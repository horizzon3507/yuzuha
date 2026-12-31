import test from 'node:test';
import assert from 'node:assert/strict';
import type { Client } from '@fluxerjs/core';
import { CommandContext, MemoryStore, GuardError } from '../src/index.js';
import { PartialModerationError } from '../src/shared/errors.js';
import { MockTransport, mockMessage, mockResources } from '../src/testing.js';
import { Runtime, registerBuiltins } from '../src/functions.js';
import { createRolesResources } from '../src/infrastructure/fluxer/resources/roles.js';
import { createSelfResources } from '../src/infrastructure/fluxer/resources/self.js';
import { fluxerPermissions as flags } from '../src/domain/permissions.js';

const replace = '$replaceSelfAssignableRoles[$array[$object[roles;$array[$object[id;12]]]]]';
function fixture(failure?: Error) {
  const transport = new MockTransport();
  const calls: unknown[] = [];
  const method = (method: string) => async (path: string, options: { auth: boolean; body?: unknown }) => {
    calls.push([method, path, options.auth, options.body]);
    if (failure) throw failure;
  };
  const client = { rest: { put: method('PUT'), delete: method('DELETE'), patch: method('PATCH') } } as unknown as Client;
  const role = { id: '12', name: 'red', guildID: '100', color: 1, position: 2, permissions: '0',
    hoist: false, mentionable: false, unicodeEmoji: null, managed: false };
  const resources = mockResources({ self: createSelfResources(client),
    roles: { ...createRolesResources(client), async list() { return [role]; }, async resolve() { return role; } } });
  const runtime = registerBuiltins(new Runtime());
  const context = () => new CommandContext({ transport, resources, command: { name: 'test' }, message: mockMessage('!test'),
    cooldown: () => 0, store: new MemoryStore() });
  return { calls, transport, role, context, run: (script: string) => runtime.execute(runtime.compile(script), context()) };
}

test('apelido, cargos do bot e seções usam operações distintas com autenticação do bot', async () => {
  const { calls, context, run } = fixture();
  await run('$botNickname[Test]');
  await run('$botRole[12;true]');
  await run('$botRole[12;false]');
  await run(replace);
  await context().resources.roles.replaceSelfAssignable!('100', [
    { id: '5', content: 'colors', roles: [{ id: '12', description: 'red' }], maxRoles: 1, requiredRoleIDs: ['12'] },
  ]);
  const me = '/guilds/100/members/@me', sections = '/guilds/100/self-assignable-roles';
  assert.deepEqual(calls, [
    ['PATCH', me, true, { nick: 'Test' }], ['PUT', me + '/roles/12', true, undefined],
    ['DELETE', me + '/roles/12', true, undefined],
    ['PUT', sections, true, { sections: [{ roles: [{ id: '12' }] }] }],
    ['PUT', sections, true, { sections: [{ id: '5', content: 'colors', roles: [{ id: '12', description: 'red' }],
      max_roles: 1, required_role_ids: ['12'] }] }],
  ]);
});

test('permissões e hierarquia são conferidas antes de qualquer alteração em @me', async () => {
  for (const id of ['1', '999']) {
    const { calls, transport, run } = fixture();
    transport.setMember('100', { id, rank: 100, owner: false, permissions: 0n });
    for (const source of ['$botNickname[n]', '$botRole[12;true]', '$botRole[12;false]', replace]) {
      await assert.rejects(run('$try[' + source + ';ignored]'), GuardError);
    }
    assert.deepEqual(calls, []);
  }
  const { calls, run, role, transport, context } = fixture();
  await assert.rejects(context().resources.self.role!('101', '12', true), GuardError);
  await assert.rejects(run('$botRole[12;yes]'), GuardError);
  await assert.rejects(run('$botRole[13;true]'), GuardError);
  await assert.rejects(run('$botNickname[' + 'a'.repeat(33) + ']'), GuardError);
  for (const patch of [{ managed: true }, { managed: false, position: 100 }, { position: 1, guildID: '101' }]) {
    Object.assign(role, patch);
    await assert.rejects(run('$botRole[12;true]'), GuardError);
    await assert.rejects(run(replace), GuardError);
  }
  Object.assign(role, { guildID: '100', permissions: String(flags.Administrator) });
  await assert.rejects(run(replace), GuardError);
  transport.setMember('100', { id: '1', rank: 100, owner: false, permissions: flags.ManageRoles | flags.ManageGuild });
  await assert.rejects(run('$botRole[12;true]'), GuardError);
  await assert.rejects(run(replace), { reason: 'PERMISSION_MISSING_AUTHOR' });
  transport.setMember('100', { id: '1', rank: 5, owner: false, permissions: flags.Administrator });
  await assert.rejects(run('$botRole[12;false]'), { reason: 'HIERARCHY' });
  await assert.rejects(run('$botNickname[n]'), { reason: 'HIERARCHY' });
  assert.deepEqual(calls, []);
});

test('uma seção inválida impede a substituição inteira. Falha parcial não permite repetição por $try', async () => {
  const { context, calls } = fixture();
  const roles = [{ id: '12' }];
  for (const item of [{ roles: [] }, { roles: [...roles, ...roles] }, { roles, requiredRoleIDs: ['99'] },
    { roles, maxRoles: 26 }, { roles, content: {} }, { roles, other: true }, { roles: [{ id: '100' }] }]) {
    await assert.rejects(context().resources.roles.replaceSelfAssignable!('100', [{ roles }, item] as never), GuardError);
  }
  assert.deepEqual(calls, []);
  const failure = new PartialModerationError('role', '999', new Error('persistence'));
  const partial = fixture(failure);
  await assert.rejects(partial.run('$try[$botRole[12;true];$botRole[12;true]]'), error => error === failure);
  assert.equal(partial.calls.length, 1);
});
