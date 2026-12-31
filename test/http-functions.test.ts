import assert from 'node:assert/strict';
import test from 'node:test';
import { CommandContext, GuardError, MemoryStore } from '../src/index.js';
import { registerBuiltins, Runtime } from '../src/functions.js';
import { MockTransport, mockResources, mockMessage } from '../src/testing.js';

function fixture() {
  const transport = new MockTransport(), calls: string[] = [];
  const hook = { id: '2', name: 'updates', guildID: '100', channelID: '200', token: 'secret', url: 'secret' };
  const invite = { code: 'abc', url: 'https://example.invalid/abc', guildID: '100', channelID: '200',
    inviterID: null, uses: 0, maxUses: null, expiresTimestamp: null };
  const resources = mockResources({
    channels: { async get(id) {
      return { id, name: 'channel', type: 0, guildID: id === '77' ? '101' : '100', position: 0,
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
    return new CommandContext({ resources, transport, store: new MemoryStore(), command: { name: 'test' },
      cooldown: () => 0, message: mockMessage('!test') });
  }
  return { calls, invite, transport, context, run: (code: string) => runtime.execute(runtime.compile(code), context()) };
}

test('convites e webhooks respeitam servidor, canal, limites, autor e bot', async () => {
  for (const id of ['1', '999']) {
    const { calls, run, transport, context } = fixture();
    transport.setMember('100', { id, rank: 1, owner: false, permissions: 0n });
    for (const script of ['$createInvite[200]', '$deleteInvite[abc]', '$setVanity[novo]', '$invites', '$webhooks']) {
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
