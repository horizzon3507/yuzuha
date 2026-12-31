import test from 'node:test';
import assert from 'node:assert/strict';
import { CommandContext, GuardError, MemoryStore, VoiceStateTracker } from '../src/index.js';
import { Runtime, registerBuiltins } from '../src/functions.js';
import { MockTransport, mockMessage, mockResources } from '../src/testing.js';
import { fluxerPermissions as flags } from '../src/domain/permissions.js';
import { createPolls, createSoundboard } from '../src/infrastructure/fluxer/resources/community.js';
import type { Client } from '@fluxerjs/core';

function fixture() {
  const calls: unknown[] = [];
  const stage = { id: '50', guildID: '100', channelID: '20', topic: 'Hoje', privacyLevel: 2,
    discoverableDisabled: true, guildScheduledEventID: null, createdAt: '2026-01-01', createdTimestamp: 1 };
  const sound = { id: '8', name: 'som', volume: 1, guildID: '100', emojiID: null, emojiName: null, available: true };
  const transport = new MockTransport(), voiceStates = new VoiceStateTracker();
  voiceStates.apply({ guildID: '100', userID: '999', channelID: '20', suppress: true });
  voiceStates.apply({ guildID: '100', userID: '1', channelID: '21' });
  const resources = mockResources({
    channels: { async get(id) {
      return { id, type: id === '21' ? 2 : 13, name: 'canal', guildID: id === '77' ? '101' : '100',
        parentID: null, position: 0, topic: null, slowmode: 0, nsfw: false };
    } },
    stages: {
      async get() { return stage; }, async list() { return [stage]; },
      async create(...args) { calls.push(args); return stage; }, async edit(...args) { calls.push(args); return stage; },
      async end(...args) { calls.push(args); }, async suppress(...args) { calls.push(args); },
      async requestToSpeak(...args) { calls.push(args); },
    },
    polls: { async get() { return null; }, async create(_, input) { calls.push(input); return '42'; }, async voters() { return ['2']; },
      async end(_, message) { calls.push(message); } },
    soundboard: {
      async list() { return [sound]; }, async get() { return sound; },
      async create(...args) { calls.push(args); return sound; }, async edit(...args) { calls.push(args); return sound; },
      async send(...args) { calls.push(args); }, async delete(...args) { calls.push(args); },
    },
  });
  const runtime = registerBuiltins(new Runtime());
  return { calls, transport, stage, sound, resources, run(code: string) {
    const ctx = new CommandContext({ transport, resources, voiceStates, store: new MemoryStore(), message: mockMessage('!test'),
      command: { name: 'test' }, cooldown: () => 0 });
    return runtime.execute(runtime.compile(code), ctx);
  } };
}

test('palco, comandos de fala, papéis e constantes do SDK', async () => {
  const { run, calls, stage } = fixture();
  assert.deepEqual(await run('$stageInfo[20]'), stage);
  assert.deepEqual(await run('$stages'), [stage]);
  assert.equal(await run('$stageRole'), 'audience');
  assert.equal(await run('$voiceParticipantID[m:321]'), '321');
  assert.equal(await run('$voiceParticipantID[user_987_private]'), '987');
  assert.equal(await run('$sdkConstant[StageInstancePrivacyLevel;GuildOnly]'), 2);
  await run('$stageStart[20;Hoje;true]');
  await run('$stageTopic[20;Novo]');
  await run('$stageRequest[20;true]');
  await run('$stageSpeaker[20;true;2]');
  await run('$stageEnd[20]');
  assert.deepEqual(calls, [['20', 'Hoje', true], ['20', 'Novo'], ['20', true], ['20', false, '2'], ['20', false]]);
});

test('autor e bot precisam de autorização efetiva. $try preserva negações e hierarquia', async () => {
  for (const id of ['1', '999']) {
    const { run, transport, calls } = fixture();
    const member = { id, owner: false, rank: 10, permissions: flags.ViewChannel };
    transport.setMember('100', member);
    for (const code of ['$stageStart[20;Hoje]', '$pollInfo[42]', '$createPoll[Hoje?;$array[Sim;Não]]', '$soundDelete[8]', '$stageRequest[20;true]']) {
      await assert.rejects(run('$try[' + code + ';ignorar]'), GuardError);
    }
    transport.setMember('100', { ...member, permissions: flags.ViewChannel | flags.ModerateStage });
    await assert.rejects(run('$stageStart[20;Hoje;true]'), GuardError);
    await assert.rejects(run('$stageEnd[20;true]'), GuardError);
    await assert.rejects(run('$stageInfo[77]'), GuardError);
    await assert.rejects(run('$stageInfo[21]'), GuardError);
    transport.setMember('100', { id: '2', owner: false, rank: 11, permissions: 0n });
    await assert.rejects(run('$stageSpeaker[20;false;2]'), { reason: 'HIERARCHY' });
    assert.deepEqual(calls, []);
    await run('$stageStart[20;Hoje]');
    assert.equal(calls.length, 1);
  }
});

test('o contexto JS rejeita opções de enquete malformadas antes de enviar', async () => {
  const { calls, resources, transport } = fixture();
  const ctx = new CommandContext({ transport, resources, store: new MemoryStore(), message: mockMessage('!test'),
    command: { name: 'test' }, cooldown: () => 0 });
  for (const invalid of [{ answers: 'ab' }, { answers: [1] }, { anonymous: 'false' }, { visibility: 3 }]) {
    await assert.rejects(ctx.resources.polls!.create('200', { question: 'Hoje?', answers: ['a'], ...invalid } as never), GuardError);
  }
  assert.deepEqual(calls, []);
});

test('enquetes e sons validam opções e limites antes de mutações', async () => {
  const { run, sound, calls } = fixture();
  await assert.rejects(run('$createPoll[Hoje?;$array[Sim;Não];769]'), GuardError);
  assert.equal(await run('$pollInfo[42]'), '');
  await assert.rejects(run('$pollVoters[42;1;101]'), GuardError);
  await assert.rejects(run('$soundCreate[Som;invalido]'), GuardError);
  await assert.rejects(run('$soundSend[20;8]'), GuardError);
  await assert.rejects(run('$soundEdit[8;alto;2]'), GuardError);
  assert.equal(calls.length, 0);
  assert.equal(await run('$createPoll[Hoje?;$array[Sim;Não];24;true]'), '42');
  assert.deepEqual(await run('$pollVoters[42;1]'), ['2']);
  await run('$endPoll[42]');
  assert.deepEqual(await run('$soundboard'), [sound]);
  assert.deepEqual(await run('$soundInfo[8]'), sound);
  await run('$soundCreate[Som;data:audio/ogg\\;base64,YWJj]');
  await run('$soundEdit[8;Nome;0.5]');
  await run('$soundSend[21;8]');
  await run('$soundDelete[8]');
  assert.equal(calls.length, 6);
});

test('o adaptador protege votos privados, neutraliza menções e projeta apenas dados de som públicos', async () => {
  const calls: unknown[] = [];
  const client = { rest: {
    async get(path: string) {
      calls.push(path);
      return path.includes('/messages/') ? { poll: { anonymous_voting: true, results_visibility: 0 } }
        : { sound_id: '8', name: 'Som', available: true, volume: 1, emoji_id: null, emoji_name: null, token: 'secret' };
    },
    async post(_path: string, options: unknown) { calls.push(options); return { id: '4' }; },
  } } as unknown as Client;
  const polls = createPolls(client);
  await assert.rejects(polls.voters('1', '2', 3), GuardError);
  assert.equal(calls.length, 1);
  assert.equal(await polls.create('1', { question: 'Teste', answers: ['a', 'b'] }), '4');
  assert.deepEqual((calls[1] as { body: { allowed_mentions: unknown } }).body.allowed_mentions, { parse: [] });
  assert.doesNotMatch(JSON.stringify(await createSoundboard(client).get('1', '8')), /secret/);
});

test('pollInfo omite votos do bot e totais ocultos até a finalização', async () => {
  const poll = {
    question: { text: 'Hoje?' }, answers: [{ answer_id: 1, poll_media: { text: 'Sim' } }],
    expiry: '2027-01-01', allow_multiselect: false, anonymous_voting: true, results_visibility: 1,
    results: { is_finalized: false, total_votes: 2, me_answer_ids: [1], answer_counts: [{ id: 1, count: 2, me_voted: true }] },
  };
  const polls = createPolls({ rest: { async get() { return { poll }; } } } as unknown as Client);
  assert.equal((await polls.get('1', '2'))?.results, null);
  poll.results.is_finalized = true;
  const info = await polls.get('1', '2');
  assert.deepEqual(info?.results, { final: true, total: 2, counts: [{ id: 1, count: 2 }] });
  assert.deepEqual(info?.answers, [{ id: 1, text: 'Sim', emojiID: null, emojiName: null }]);
});

test('tags, contagens e origem do som usam as rotas tipadas e exigem autoridade nos recursos privados', async () => {
  const { createChannelsResources } = await import('../src/infrastructure/fluxer/resources/channels.js');
  const { createRolesResources } = await import('../src/infrastructure/fluxer/resources/roles.js');
  const log: string[] = [];
  const tag = { id: '3', name: 'Artes', moderated: true, emoji_id: null, emoji_name: null };
  const change = async (path: string, options: { body?: { name: string } }) => {
    log.push(path);
    if (options.body) assert.equal(options.body.name, 'Artes');
    return { available_tags: options.body ? [tag] : [], token: 'private' };
  };
  const client = { rest: { post: change, put: change, delete: change, async get(path: string) {
    log.push(path);
    return path.endsWith('/member-counts') ? { '5': 42 } : { id: '5', name: 'Sons', icon: null, features: [], token: 'private' };
  } } } as unknown as Client;
  const resources = mockResources({ channels: {
    changeForumTag: createChannelsResources(client).changeForumTag,
    async get(id) { return { id, type: Number(id), guildID: id === '99' ? 'other' : '100',
      parentID: null, name: 'Forum', position: 0, topic: null, slowmode: 0, nsfw: false }; },
  }, roles: createRolesResources(client), soundboard: createSoundboard(client) });
  const runtime = registerBuiltins(new Runtime());
  const transport = new MockTransport();
  const run = (code: string) => runtime.execute(runtime.compile(code), new CommandContext({
    resources, transport, store: new MemoryStore(), message: mockMessage('!test'), command: { name: 'test' }, cooldown: () => 0,
  }));
  for (const code of ['$createForumTag[99;Artes]', '$editForumTag[2;3;Artes]', '$createForumTag[15; ]', '$deleteForumTag[15;x]']) {
    await assert.rejects(run(code), GuardError);
  }
  for (const id of ['1', '999']) {
    const actor = { id, owner: false, permissions: flags.ViewChannel, rank: 1 };
    transport.setMember('100', actor);
    for (const code of ['$createForumTag[15;Artes]', '$roleMemberCounts']) {
      await assert.rejects(run('$try[' + code + ';ignore]'), GuardError);
    }
    transport.setMember('100', { ...actor, permissions: flags.Administrator });
  }
  assert.deepEqual(log, []);
  const expected = [{ id: '3', name: 'Artes', moderated: true, emojiID: null, emojiName: null }];
  assert.deepEqual(await run('$createForumTag[15;Artes;true]'), expected);
  assert.deepEqual(await run('$editForumTag[16;3;Artes]'), expected);
  assert.deepEqual(await run('$deleteForumTag[15;3]'), []);
  assert.deepEqual(await run('$roleMemberCounts'), { '5': 42 });
  assert.deepEqual(await run('$soundSource[5;8]'), { id: '5', name: 'Sons', icon: null, features: [] });
  assert.deepEqual(log, ['/channels/15/tags', '/channels/16/tags/3', '/channels/15/tags/3',
    '/guilds/100/roles/member-counts', '/soundboard-sounds/8/guild/5']);
});
