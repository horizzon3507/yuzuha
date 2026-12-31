import test from 'node:test';
import assert from 'node:assert/strict';
import type { REST } from '@fluxerjs/rest';
import { FluxerAPI } from '../src/api.js';
import { definitions, schemas } from '../src/api/definitions.js';
import { FluxerValidationError, validateRequest, validateResponse } from '../src/api/validation.js';

test('todos os contratos têm resposta e referências resolvidas, inclusive esquemas recursivos', () => {
  function visit(obj: unknown) {
    if (!obj || typeof obj !== 'object') return;
    if ('ref' in obj && typeof obj.ref === 'string') assert.ok(Object.hasOwn(schemas, obj.ref), obj.ref);
    for (const value of Object.values(obj)) visit(value);
  }
  for (const spec of Object.values(definitions)) assert.ok(Object.keys(spec.responses).length);
  visit(definitions);
  visit(schemas);
});

test('validação de entrada cobre IDs, cursores, referências, limites e variantes', () => {
  const path = { channel_id: '9223372036854775807' };
  assert.deepEqual(validateRequest('list_messages', { path, query: { limit: '100' } }), { path, query: { limit: '100' } });
  for (const channel_id of ['', '01', '1.1', '9223372036854775808', -1, 1.5, 2 ** 53, NaN, Infinity, null, true]) {
    assert.throws(() => validateRequest('get_channel', { path: { channel_id } }), FluxerValidationError);
  }
  for (const query of [{ limit: '101' }, { limit: '0' }, { limit: 5 }, { before: '1', after: '2' }, { typo: 1 }]) {
    assert.throws(() => validateRequest('list_messages', { path, query }), FluxerValidationError);
  }
  for (const answer_ids of [[0], [1.5], [2 ** 31], Array(101).fill(1), new Array(1)]) {
    assert.throws(() => validateRequest('set_poll_votes', { path: { ...path, message_id: 1 }, body: { answer_ids } }), FluxerValidationError);
  }
  assert.doesNotThrow(() => validateRequest('set_poll_votes', { path: { ...path, message_id: 1 }, body: { answer_ids: [1] } }));
  assert.throws(() => validateRequest('exchange_oauth2_token', { body: { grant_type: 'refresh_token' } }), FluxerValidationError);
  assert.doesNotThrow(() => validateRequest('exchange_oauth2_token', { body: { grant_type: 'refresh_token', refresh_token: 'x' } }));
  assert.throws(() => validateRequest('get_operator_pass_certificate_pdf', { path: { token: 'invalid' } }), FluxerValidationError);
});

test('payload é copiado e rejeita ciclos, getters, toJSON e chaves desconhecidas sem expor valores', () => {
  const path = { channel_id: 1 };
  const data = { path, body: { content: 'original' } };
  const copy = validateRequest('send_message', data);
  data.body.content = 'mudou';
  assert.equal(copy.body.content, 'original');
  const cycle: Record<string, unknown> = {};
  cycle.x = cycle;
  let ran = false;
  for (const body of [cycle, { get content() { ran = true; return ''; } }, { toJSON() { ran = true; } },
    { 'sensitive-key': 'sensitive', content: 'sensitive' }, JSON.parse('{"__proto__":"sensitive"}')]) {
    assert.throws(() => validateRequest('send_message', { path, body }),
      e => e instanceof FluxerValidationError && !e.message.includes('sensitive'));
  }
  assert.equal(ran, false);
});

test('respostas distinguem status, corpos vazios, binários e JSON', () => {
  assert.equal(validateResponse('execute_webhook', undefined, 204), undefined);
  assert.throws(() => validateResponse('get_channel', { id: '1' }, 200), FluxerValidationError);
  assert.throws(() => validateResponse('list_messages', [], 404), FluxerValidationError);
  assert.throws(() => validateResponse('list_messages', [null]), FluxerValidationError);
  assert.deepEqual(validateResponse('list_messages', []), []);
  assert.throws(() => validateResponse('download_admin_signed_file', 'bad'), FluxerValidationError);
  assert.equal(validateResponse('download_admin_signed_file', new Uint8Array(1)).length, 1);
});

test('modo estrito do cliente de bot bloqueia chamadas inválidas antes do REST e verifica a resposta', async () => {
  let count = 0;
  const rest = { get: async () => { count++; return { id: '1' }; } } as unknown as REST;
  const strict = new FluxerAPI({ rest }, { validation: 'strict' });
  const path = { channel_id: '1' };
  await assert.rejects(strict.request('list_messages', { path, query: { limit: '101' } }), FluxerValidationError);
  assert.equal(count, 0);
  await assert.rejects(strict.request('get_channel', { path }), FluxerValidationError);
  const requestOnly = new FluxerAPI({ rest }, { validation: 'request' });
  assert.equal((await requestOnly.request('get_channel', { path })).id, '1');
  assert.equal(count, 2);
});

test('validação avulsa também verifica segmentos, cabeçalhos e inteiros de 64 bits', () => {
  for (const invite_code of ['.', '..', 'a/b', 'a\\b', '\u0000', '\uD800']) {
    assert.throws(() => validateRequest('get_invite', { path: { invite_code } }), FluxerValidationError);
  }
  assert.throws(() => validateRequest('list_user_gifts', { header: { 'x-fluxer-capabilities': 'a\nb' } }), FluxerValidationError);
  const create = (permissions: unknown) => validateRequest('create_guild_role', {
    path: { guild_id: '1' }, body: { name: 'test', permissions },
  });
  for (const value of [-1, '-1', '18446744073709551616', '10n', '0x02', '1.5']) {
    assert.throws(() => create(value), FluxerValidationError);
  }
  assert.equal(create('18446744073709551615').body.permissions, '18446744073709551615');
});
