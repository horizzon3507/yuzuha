import assert from 'node:assert/strict';
import test from 'node:test';
import type { Client } from '@fluxerjs/core';
import type { RequestOptions } from '@fluxerjs/rest';
import { CommandContext, GuardError, MemoryStore } from '../src/index.js';
import { registerBuiltins, Runtime } from '../src/functions.js';
import { createWebhooksResources } from '../src/infrastructure/fluxer/resources/webhooks.js';
import { MockTransport, mockMessage, mockResources } from '../src/testing.js';

function fixture(owner = true) {
  const transport = new MockTransport(), runtime = registerBuiltins(new Runtime());
  const requests: Array<{ url: string; options: RequestOptions }> = [];
  const result = { id: '50', name: 'release', guild_id: '100', channel_id: '200', type: 1, token: 'secret' };
  const hook = { id: '50', name: 'release', guildID: '100', channelID: '200', token: 'secret' };
  const request = async (url: string, options: RequestOptions) => {
    requests.push({ url, options });
    if (url.endsWith('/slack')) {
      if ((options.body as { text: string }).text === 'error') throw new Error(url);
      return 'ok';
    }
    return url.endsWith('/secret') ? result : undefined;
  };
  const client = { rest: { get: request, post: request } } as unknown as Client;
  const resources = mockResources({
    channels: { async get(id) { return { id, name: 'general', type: 0, guildID: '100', position: 0,
      topic: null, slowmode: 0, nsfw: false, parentID: null }; } },
    webhooks: { ...createWebhooksResources(client), async fetch() { return hook; } },
  });
  return { transport, requests, result, hook, run(code: string) {
    const ctx = new CommandContext({ transport, resources, store: new MemoryStore(), command: { name: 'test' },
      message: mockMessage('!test'), cooldown: () => 0, isOwner: () => owner });
    return runtime.execute(runtime.compile(code), ctx);
  } };
}

const slack = '$webhookCallback[50;slack;$object[text;hello]]';

test('uma credencial interna atende ao perfil e às quatro integrações sem enviar Authorization', async () => {
  const { requests, run } = fixture();
  assert.deepEqual(await run('$webhookProfile[50]'), { id: '50', name: 'release', guildID: '100', channelID: '200', type: 1 });
  assert.equal(await run(slack), '');
  await run('$webhookCallback[50;instatus;$object[page;$object[id;status]]]');
  await run('$webhookCallback[50;libredesk;$object[event;webhook.test;payload;$object[subject;ticket]]]');
  await run('$webhookCallback[50;github;$object[sender;$object[id;1;login;user;html_url;url;avatar_url;avatar]];push;delivery-1]');
  assert.deepEqual(requests.map(r => r.url), ['', '/slack', '/instatus', '/libredesk', '/github'].map(path => '/webhooks/50/secret' + path));
  assert.ok(requests.every(r => r.options.auth === false));
  assert.deepEqual(requests.at(-1)?.options.headers, { 'x-github-event': 'push', 'x-github-delivery': 'delivery-1' });
});

test('uma integração não pode trocar de servidor ou canal, contornar permissões ou revelar o token em erros', async () => {
  await assert.rejects(fixture(false).run('$try[' + slack + ';ignore]'), { reason: 'OWNER_ONLY' });
  for (const id of ['1', '999']) {
    const { run, transport, requests } = fixture();
    transport.setMember('100', { id, owner: false, rank: 1, permissions: 0n });
    await assert.rejects(run('$webhookProfile[50]'), GuardError);
    await assert.rejects(run('$try[' + slack + ';ignore]'), GuardError);
    assert.equal(requests.length, 0);
  }
  const { run, requests, result, hook } = fixture();
  for (const code of ['$webhookCallback[50;other;$object[a;b]]', '$webhookCallback[50;github;$object[action;x]]',
    '$webhookCallback[50;slack;$object[text;test];push]', '$webhookCallback[50;slack;$object[token;bad]]']) {
    await assert.rejects(run('$try[' + code + ';ignore]'), GuardError);
  }
  assert.equal(requests.length, 0);
  await assert.rejects(run('$webhookCallback[50;slack;$object[text;error]]'),
    e => e instanceof Error && !String(e).includes('secret') && !JSON.stringify(e).includes('secret'));
  result.channel_id = '201';
  await assert.rejects(run('$webhookProfile[50]'), GuardError);
  hook.guildID = '300';
  await assert.rejects(run(slack), GuardError);
  assert.equal(requests.length, 2);
});
