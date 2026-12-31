import assert from 'node:assert/strict';
import test from 'node:test';
import type { Client } from '@fluxerjs/core';
import { createInstanceResources } from '../src/infrastructure/fluxer/resources/instance.js';
import { CommandContext, GuardError, MemoryStore, VoiceStateTracker } from '../src/index.js';
import { registerBuiltins, Runtime } from '../src/functions.js';
import { MockTransport, mockResources, mockMessage } from '../src/testing.js';

function fixture(owner = false) {
  const voiceStates = new VoiceStateTracker();
  const api = createInstanceResources({ rest: {
    get: async (url: string, options: { auth: boolean }) => {
      calls.push(String(options.auth) + ' ' + url);
      switch (url.split('?')[0]) {
        case '/oauth2/applications/1/public': return { id: '1', name: 'App', icon: null, description: null, scopes: [],
          redirect_uris: ['secret'], bot_public: true, bot: { id: '3', username: 'a', discriminator: '1', bio: null, flags: 0, token: 'secret' } };
        case '/users/check-tag': return { taken: false };
        case '/operator-pass/releases/latest': return { release: null };
        case '/operator-pass/state': return { phase: 'standard', currency: 'BRL', price_minor: 33, max_quantity: 1,
          now: '2026-01-01T00:00:00Z', quote: 'secret', withdrawal_rule: null, holder: null, seller_phone: 'secret', purchase_blocked_reason: null };
        case '/operator-pass/wall': return { version: 1, operators: ['1', '2'].map(id =>
          ({ id, name: 'test', avatar: null, avatar_url: null, tier: 1, quote: 'secret' })) };
        case '/premium/price-ids': return { currency: 'BRL', gift_currency: null, monthly_amount_minor: 25, distribution: null };
        case '/reports/flows/message': return { target_type: 'message', surface: 'dsa', revision_hash: 'x',
          locale: 'pt-BR', start_screen_id: '1', guidelines_url: null, screens: [], notices: [] };
      }
      throw new Error('Unexpected request');
    },
  } } as unknown as Client);
  const transport = new MockTransport(), calls: string[] = [];
  const hook = { id: '2', name: 'updates', guildID: '100', channelID: '200', token: 'secret', url: 'secret' };
  const invite = { code: 'abc', url: 'https://example.invalid/abc', guildID: '100', channelID: '200',
    inviterID: null, uses: 0, maxUses: null, expiresTimestamp: null };
  const resources = mockResources({
    instance: api,
    soundboard: { async entrance(id) { calls.push(id); } },
    channels: { async get(id) {
      return { id, name: 'channel', type: id === '20' ? 2 : 0, guildID: id === '77' ? '101' : '100', position: 0,
        topic: null, slowmode: 0, nsfw: false, parentID: null };
    } },
    invites: {
      async get(code) { return { ...invite, code, guildID: code === 'other' ? '101' : '100' }; },
      async listChannel(id) { calls.push(id); return [invite, { ...invite, channelID: '300' }]; },
      async create(id) { calls.push(id); return invite; },
      async delete(code) { calls.push(code); },
      async list(id) { calls.push(id); return [invite]; },
      async setVanity(id) { calls.push(id); return { code: 'x', uses: 0 }; },
    },
    webhooks: {
      async listGuild(id) { calls.push(id); return [hook, { ...hook, guildID: '101' }]; },
      async list(id) { calls.push(id); return [hook, { ...hook, channelID: '201' }]; },
      async create(id) { calls.push(id); return hook; },
      async fetch() { return hook; },
    },
  });
  const runtime = registerBuiltins(new Runtime());
  function context() {
    return new CommandContext({ resources, transport, voiceStates, isOwner: () => owner, store: new MemoryStore(), command: { name: 'test' },
      cooldown: () => 0, message: mockMessage('!test') });
  }
  return { calls, invite, transport, context, voiceStates, run: (code: string) => runtime.execute(runtime.compile(code), context()) };
}

test('convites e webhooks respeitam servidor, canal, limites, autor e bot', async () => {
  for (const id of ['1', '999']) {
    const { calls, run, transport, context } = fixture();
    transport.setMember('100', { id, rank: 1, owner: false, permissions: 0n });
    for (const script of ['$createInvite[200]', '$deleteInvite[abc]', '$setVanity[novo]', '$invites', '$webhooks', '$guildWebhooks', '$channelInvites']) {
      await assert.rejects(run('$try[' + script + ';ignorar]'), GuardError);
    }
    await assert.rejects(context().resources.invites.listChannel!('200'), GuardError);
    await assert.rejects(context().resources.webhooks.listGuild!('100'), GuardError);
    assert.deepEqual(calls, []);
  }
  const { calls, run, context } = fixture();
  for (const code of ['$createInvite[77]', '$createInvite[200;101]', '$createInvite[200;1;8d]', '$deleteInvite[other]']) {
    await assert.rejects(run(code), GuardError);
  }
  await assert.rejects(context().resources.webhooks.listGuild!('101'), GuardError);
  await assert.rejects(context().resources.webhooks.fetch('3'), GuardError);
  assert.deepEqual(calls, []);
});

test('projeção de webhook omite token e URL apenas nas saídas de script', async () => {
  const { run, context } = fixture();
  const visible = { id: '2', name: 'updates', guildID: '100', channelID: '200' };
  assert.deepEqual(await run('$webhooks'), [visible]);
  assert.deepEqual(await run('$createWebhook[200;updates]'), visible);
  assert.equal((await context().resources.webhooks.fetch('2')).token, 'secret');
});

test('listas de canal e servidor não misturam escopos nem revelam tokens', async () => {
  const { run, invite } = fixture();
  assert.deepEqual(await run('$channelInvites'), [invite]);
  assert.deepEqual(await run('$channelInvites[<#200>]'), [invite]);
  await assert.rejects(run('$channelInvites[77]'), GuardError);
  assert.deepEqual(await run('$guildWebhooks'), [{ id: '2', name: 'updates', guildID: '100', channelID: '200' }]);
});

test('consultas de instância usam as rotas públicas sem autenticação e projetam apenas campos seguros', async () => {
  const { run, calls } = fixture();
  assert.deepEqual(await run('$publicApplication[1]'), { id: '1', name: 'App', icon: null, description: null, botID: '3', botPublic: true });
  assert.equal(await run('$operatorPassRelease'), '');
  assert.deepEqual(await run('$operatorPassState[br]'), { phase: 'standard', now: '2026-01-01T00:00:00Z',
    currency: 'BRL', priceMinor: 33, maxQuantity: 1 });
  assert.deepEqual(await run('$operatorPassWall[1;1]'), { version: 1, total: 2, operators: [{ id: '2', name: 'test', tier: 1, avatarURL: null }] });
  assert.deepEqual(await run('$premiumPrices[br;web]'), { currency: 'BRL', monthly: null, yearly: null, monthlyMinor: 25, yearlyMinor: null });
  assert.deepEqual(await run('$reportFlow[message;dsa;pt-BR]'), { locale: 'pt-BR', startScreenID: '1', guidelinesURL: null, screens: [] });
  assert.deepEqual(calls, ['false /oauth2/applications/1/public', 'false /operator-pass/releases/latest',
    'false /operator-pass/state?country_code=BR', 'false /operator-pass/wall', 'false /premium/price-ids?country_code=BR&distribution=web',
    'false /reports/flows/message?surface=dsa&locale=pt-BR']);
});

test('guardas de acesso e de parâmetros não viram fallback de $try', async () => {
  const { run, calls } = fixture();
  for (const code of ['$publicApplication[abc]', '$operatorPassWall[101]', '$operatorPassState[BRA]', '$premiumPrices[BR;x?y]',
    '$reportFlow[other]', '$reportFlow[user;other]', '$reportFlow[user;dsa;pt?]', '$usernameTagAvailable[name;1234]']) {
    await assert.rejects(run('$try[' + code + ';ignorar]'), GuardError);
  }
  assert.deepEqual(calls, []);
  const owner = fixture(true);
  await assert.rejects(owner.run('$usernameTagAvailable[name;invalid]'), GuardError);
  assert.equal(await owner.run('$usernameTagAvailable[name;0012]'), true);
  assert.deepEqual(owner.calls, ['true /users/check-tag?username=name&discriminator=0012']);
});

test('som de entrada exige conexão e permissões efetivas de autor e bot', async () => {
  for (const id of ['1', '999']) {
    const { run, calls, transport, voiceStates } = fixture();
    const code = '$entranceSound[20]';
    await assert.rejects(run(code), GuardError);
    for (const userID of ['1', '999']) voiceStates.apply({ guildID: '100', channelID: '20', userID });
    assert.equal(await run(code), '');
    assert.deepEqual(calls.splice(0), ['20']);
    transport.setMember('100', { id, owner: false, rank: 1, permissions: 0n });
    await assert.rejects(run('$try[' + code + ';ignorar]'), GuardError);
    assert.deepEqual(calls, []);
  }
});

test('listas autorizadas usam a entidade certa do SDK por canal ou servidor', async () => {
  const { createInvitesResources } = await import('../src/infrastructure/fluxer/resources/invites.js');
  const { createWebhooksResources } = await import('../src/infrastructure/fluxer/resources/webhooks.js');
  const calls: string[] = [];
  const invite = { code: 'abc', guildSnapshot: { id: '100', features: [] }, channelSnapshot: { id: '200' },
    isGuild: () => true, isGroupDM: () => false };
  const hook = { id: '2', name: 'updates', channelId: '200', guildId: '100', token: 'secret' };
  const client = {
    channels: { async fetch(id: string) {
      return { isGuild: () => true, createWebhook() {},
        async fetchInvites() { calls.push('invites:' + id); return [invite]; },
        async fetchWebhooks() { calls.push('channel:' + id); return [hook]; } };
    } },
    guilds: { async resolve(id: string) {
      return { async fetchWebhooks() { calls.push('guild:' + id); return [hook]; } };
    } },
  } as unknown as Client;
  const resources = mockResources({
    channels: { async get(id) { return { id, name: 'test', type: 0, guildID: '100', position: 0,
      topic: null, slowmode: 0, nsfw: false, parentID: null }; } },
    webhooks: createWebhooksResources(client), invites: createInvitesResources(client),
  });
  const ctx = new CommandContext({ resources, transport: new MockTransport(), store: new MemoryStore(),
    command: { name: 'test' }, cooldown: () => 0, message: mockMessage('!test') });
  const runtime = registerBuiltins(new Runtime());
  for (const script of ['$channelInvites', '$webhooks', '$guildWebhooks']) {
    const result = await runtime.execute(runtime.compile(script), ctx);
    assert.ok(Array.isArray(result) && result.length === 1);
    assert.doesNotMatch(JSON.stringify(result), /secret/);
  }
  assert.deepEqual(calls, ['invites:200', 'channel:200', 'guild:100']);
});
