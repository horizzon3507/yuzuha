import assert from 'node:assert/strict';
import test from 'node:test';
import type { Client } from '@fluxerjs/core';
import type { RequestOptions } from '@fluxerjs/rest';
import { CommandContext, GuardError, MemoryStore } from '../src/index.js';
import { Runtime, registerBuiltins } from '../src/functions.js';
import { MockTransport, mockMessage, mockResources } from '../src/testing.js';
import { createChannelsResources } from '../src/infrastructure/fluxer/resources/channels.js';
import { createMessagesResources } from '../src/infrastructure/fluxer/resources/messages.js';
import { PartialModerationError } from '../src/shared/errors.js';
import { fluxerPermissions as flags } from '../src/domain/permissions.js';

function fixture({ owner = true, kind = 1, member = true, failure }: {
  owner?: boolean; kind?: number; member?: boolean; failure?: Error;
} = {}) {
  const transport = new MockTransport(), runtime = registerBuiltins(new Runtime());
  const calls: string[] = [];
  const recipient = (id: string) => ({ id, username: 'sensitive', discriminator: '1',
    global_name: null, avatar: null, avatar_color: null, flags: 0 });
  const request = (method: string) => async (url: string, options: RequestOptions) => {
    assert.equal(options.auth, true);
    calls.push(method + ' ' + url);
    if (method === 'GET') return [
      { id: '200', type: 1, recipients: [recipient('1')] },
      { id: '300', type: 3, recipients: [recipient('2'), recipient('1')] },
      { id: '400', type: 1, recipients: [recipient('2')] },
      { id: '500', type: 999, recipients: [recipient('1')] },
      { id: '600', type: 1, guild_id: '100', recipients: [recipient('1')] },
    ];
  };
  const client = { rest: { get: request('GET'), put: request('PUT'), delete: request('DELETE') },
    channels: { async fetch(id: string) {
      return { isTextBased: () => true, async bulkDeleteMyMessages(...args: unknown[]) {
        assert.deepEqual(args, []);
        calls.push('clear ' + id);
        if (failure) throw failure;
      } };
    } },
  } as unknown as Client;
  const guildID = kind === 0 ? '100' : undefined;
  const resources = mockResources({
    channels: { ...createChannelsResources(client), async get(id) {
      return { id, type: kind, name: 'test', guildID: guildID ?? null, recipientIDs: [member ? '1' : '2'],
        parentID: null, position: 0, topic: null, slowmode: 0, nsfw: false };
    } },
    messages: createMessagesResources(client),
  });
  const context = () => new CommandContext({ resources, transport, store: new MemoryStore(), isOwner: () => owner,
    command: { name: 'test' }, message: mockMessage('!test', { guildID }), cooldown: () => 0 });
  return { context, transport, calls, run: (code: string) => runtime.execute(runtime.compile(code), context()) };
}

test('somente o dono participante lista IDs em comum e fixa a conversa atual', async () => {
  const { run, calls, context } = fixture();
  assert.deepEqual(await run('$sharedPrivateChannelIDs'), ['200', '300']);
  await run('$pinPrivateChannel[true]');
  await run('$pinPrivateChannel[false]');
  assert.deepEqual(calls, ['GET /users/@me/channels', 'PUT /users/@me/channels/200/pin', 'DELETE /users/@me/channels/200/pin']);
  await assert.rejects(context().resources.channels.sharedPrivateIDs!('2'), GuardError);
  const group = fixture({ kind: 3 });
  await assert.rejects(group.run('$sharedPrivateChannelIDs'), GuardError);
  await group.run('$pinPrivateChannel[true]');
  assert.deepEqual(group.calls, ['PUT /users/@me/channels/200/pin']);
  for (const settings of [{ owner: false }, { kind: 0 }, { member: false }, { kind: 999 }]) {
    const f = fixture(settings);
    for (const script of ['$sharedPrivateChannelIDs', '$pinPrivateChannel[true]', '$pinPrivateChannel[x]']) {
      await assert.rejects(f.run('$try[' + script + ';ignore]'), GuardError);
    }
    assert.deepEqual(f.calls, []);
  }
});

test('exclusão integral exige dono, autor e bot no canal do servidor e não repete falha parcial', async () => {
  const code = '$deleteMyChannelMessages';
  for (const settings of [{}, { kind: 0, owner: false }]) {
    const f = fixture(settings);
    await assert.rejects(f.run(code), GuardError);
    assert.deepEqual(f.calls, []);
  }
  for (const id of ['1', '999']) for (const permissions of [flags.SendMessages, flags.ManageMessages]) {
    const f = fixture({ kind: 0 });
    f.transport.setMember('100', { id, rank: 1, owner: false, permissions });
    await assert.rejects(f.run('$try[' + code + ';ignore]'), GuardError);
    assert.deepEqual(f.calls, []);
  }
  const allowed = fixture({ kind: 0 });
  await allowed.run(code);
  assert.deepEqual(allowed.calls, ['clear 200']);
  const failure = new PartialModerationError('clear', '200', new Error('partial'));
  const f = fixture({ kind: 0, failure });
  await assert.rejects(f.run('$try[' + code + ';' + code + ']'), error => error === failure);
  assert.deepEqual(f.calls, ['clear 200']);
});
