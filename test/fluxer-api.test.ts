import test from 'node:test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import type { REST, RequestOptions } from '@fluxerjs/rest';
import { FluxerAPI, operations } from '../src/api.js';
import { routes } from '../src/api/routes.js';

function fixture() {
  const calls: { method: string; path: string; options: RequestOptions }[] = [];
  const rest = Object.fromEntries(['get', 'post', 'put', 'delete', 'patch'].map(method =>
    [method, async (path: string, options: RequestOptions) => { calls.push({ method, path, options }); return { id: '1' }; }]));
  return { api: new FluxerAPI({ rest: rest as unknown as REST }), calls };
}

test('cada operação gera um caminho relativo com o método e a credencial do inventário', async () => {
  const { api, calls } = fixture();
  assert.equal(operations.length, 183);
  assert.equal(operations.filter(key => routes[key].auth === 'bot').length, 161);
  for (const id of operations) {
    const route = routes[id];
    const path = Object.fromEntries([...route.path.matchAll(/\{(\w+)\}/g)].map(m => [m[1], '123']));
    const query = Object.fromEntries(('requiredQuery' in route ? route.requiredQuery : []).map(name => [name, '123']));
    await api.request(id, { path, query, ...('body' in route && { body: {} }) } as never);
    const call = calls.at(-1)!;
    assert.equal(call.method, route.method);
    assert.equal(call.options.auth, route.auth === 'bot');
    assert.equal(call.path.split('?')[0], route.path.replace(/\{\w+\}/g, '123'));
  }
});

test('HTTP tipado preserva cursores, arquivos, motivos, respostas, cancelamento e credenciais', async () => {
  const { api, calls } = fixture();
  const msg = await api.request('send_message', { path: { channel_id: '1' }, body: { content: 'a' },
    files: [{ name: 'test.txt', data: new Uint8Array([1]) }] });
  assert.equal(msg.id, '1');
  assert.equal(calls[0]?.options.files?.length, 1);
  await api.request('list_messages', { path: { channel_id: '1' }, query: { before: '2', limit: '20' } });
  assert.equal(calls[1]?.path, '/channels/1/messages?before=2&limit=20');
  await api.request('delete_stage_instance', { path: { channel_id: '2' }, reason: 'fim hoje' });
  assert.equal(calls[2]?.options.headers?.['X-Audit-Log-Reason'], 'fim%20hoje');
  await api.request('get_webhook_with_token', { path: { webhook_id: '3', token: 'a?b#c' } });
  assert.equal(calls[3]?.path, '/webhooks/3/a%3Fb%23c');
  assert.equal(calls[3]?.options.auth, false);
  await assert.rejects(api.request('get_channel', { path: { channel_id: '..' } }), TypeError);
  await assert.rejects(api.request('get_channel', { path: { channel_id: '/' } }), TypeError);
  await assert.rejects(api.request('get_channel', { path: { channel_id: 2 ** 53 } }), TypeError);
  await assert.rejects(api.request('get_channel', { path: { channel_id: 0.5 } }), TypeError);
  await assert.rejects(api.request('get_gateway_bot', { signal: AbortSignal.abort() }), { name: 'AbortError' });
  // @ts-expect-error Operações de sessão não são operações do bot.
  await assert.rejects(api.request('set_poll_votes', {}), TypeError);
  // @ts-expect-error channel_id obrigatório.
  await assert.rejects(api.request('get_channel', {}), TypeError);
  // @ts-expect-error topic obrigatório.
  if (false) await api.request('create_stage_instance', { body: { channel_id: '1' } });
  assert.equal(calls.length, 4);
});

test('inventário cobre toda rota botToken e delimita webhook, sessão e gateway', async () => {
  const markdown = await readFile(new URL('../docs/HTTP-MATRIX.md', import.meta.url), 'utf8');
  const rows = markdown.split('\n').filter(line => line.startsWith('| `')).map(line => line.replaceAll('`', '').split(' | '));
  assert.equal(rows.length, 492);
  assert.equal(rows.filter(row => row[3]?.includes('botToken')).length, 160);
  assert.equal(new Set(rows.map(row => row[0])).size, rows.length);
  const listed = new Set<string>();
  const mappings = JSON.parse(await readFile(new URL('../scripts/http-functions.json', import.meta.url), 'utf8'));
  const catalog = JSON.parse(await readFile(new URL('../editors/vscode/functions.json', import.meta.url), 'utf8')) as { name: string }[];
  const names = new Set(catalog.map(fn => fn.name));
  assert.deepEqual(new Set(Object.keys(mappings)), new Set(operations));
  for (const [raw, http, auth, security, script] of rows) {
    const id = raw!.slice(2);
    if (auth === 'fora do cliente de bot') {
      assert.ok(!security!.includes('botToken') && !Object.hasOwn(routes, id), id);
      continue;
    }
    const fn = mappings[id];
    assert.ok(fn === null || names.has(fn), id);
    assert.equal(script, fn ? '$' + fn + ' |' : 'só nativo |', id);
    const spec = routes[id as keyof typeof routes];
    assert.equal(spec.auth, auth, id);
    assert.equal(spec.method.toUpperCase() + ' ' + spec.path, http, id);
    assert.equal(auth === 'bot', security!.includes('botToken') || id === 'get_gateway_bot', id);
    if (auth === 'webhook') assert.match(spec.path, /^\/webhooks\/\{webhook_id\}\/\{token\}/);
    listed.add(id);
  }
  assert.deepEqual(listed, new Set(operations));
});
