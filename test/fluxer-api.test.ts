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
  assert.equal(operations.length, 183);
  assert.equal(operations.filter(key => routes[key].auth === 'bot').length, 161);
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

test('REST do SDK entrega as operações ao servidor simulado com credenciais isoladas', async t => {
  const { createServer } = await import('node:http');
  const { REST } = await import('@fluxerjs/rest');
  const received: { method?: string; url?: string; auth?: string; type?: string; body: string }[] = [];
  const server = createServer(async (req, res) => {
    const bytes: Buffer[] = [];
    for await (const chunk of req) bytes.push(chunk);
    received.push({ method: req.method, url: req.url, auth: req.headers.authorization,
      type: req.headers['content-type'], body: Buffer.concat(bytes).toString('utf8') });
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end('{"id":"1"}');
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise<void>(resolve => server.close(() => resolve())));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const rest = new REST({ api: 'http://127.0.0.1:' + address.port, retries: 0 }).setToken('offline');
  const api = new FluxerAPI({ rest });
  for (const key of operations) {
    const spec = routes[key];
    const path = Object.fromEntries([...spec.path.matchAll(/\{(\w+)\}/g)].map(m => [m[1], '123']));
    const query = Object.fromEntries(('requiredQuery' in spec ? spec.requiredQuery : []).map(name => [name, '123']));
    await api.request(key, { path, query, ...('body' in spec && { body: {} }) } as never);
    const req = received.at(-1)!;
    assert.equal(req.method, spec.method.toUpperCase(), key);
    const prefix = key === 'get_well_known_fluxer' ? '' : '/v1';
    assert.equal(req.url?.split('?')[0], prefix + spec.path.replace(/\{\w+\}/g, '123'), key);
    assert.equal(req.auth, spec.auth === 'bot' ? 'Bot offline' : undefined, key);
  }
  assert.equal(received.length, operations.length);
  await api.request('send_message', { path: { channel_id: '2' }, body: { content: 'hello' },
    files: [{ name: 'example.txt', data: Buffer.from('test-file') }] });
  const upload = received.at(-1)!;
  assert.match(upload.type!, /^multipart\/form-data; boundary=/);
  assert.match(upload.body, /payload_json/);
  assert.match(upload.body, /"content":"hello"/);
  assert.match(upload.body, /test-file/);
});
