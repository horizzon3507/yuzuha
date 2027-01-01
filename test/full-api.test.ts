import assert from 'node:assert/strict';
import test from 'node:test';
import { FluxerHTTP, FluxerHTTPError, FluxerValidationError, fullOperations, validateRequest } from '../src/api/full.js';
import { definitions, schemas } from '../src/api/definitions.js';
import type { Rule } from '../src/api/validation.js';
import type { Data } from '../src/api/path.js';

const baseURL = 'https://example.invalid/api/v1';
const bot = { scheme: 'botToken', token: 'offline' } as const;
const session = { scheme: 'sessionToken', token: 'offline' } as const;
const oauth = { scheme: 'oauth2Token', token: 'offline' } as const;

function sample(rule: Rule): unknown {
  if (rule.ref) return sample({ ...schemas[rule.ref], ...rule, ref: undefined });
  if (rule.format === 'int64' || rule.format === 'snowflake') return '123';
  if (rule.const !== undefined) return rule.const;
  if (rule.enum) return rule.enum[0];
  if (rule.anyOf || rule.oneOf) return sample((rule.anyOf ?? rule.oneOf)![0]!);
  switch (Array.isArray(rule.type) ? rule.type[0] : rule.type) {
    case 'object': return Object.fromEntries((rule.required ?? []).map(k => [k, sample(rule.properties![k]!)]));
    case 'array': return Array.from({ length: rule.minItems ?? 0 }, () => sample(rule.items!));
    case 'boolean': return true;
    case 'number': case 'integer': return rule.minimum ?? (rule.exclusiveMinimum ?? 0) + 1;
    case 'string': {
      if (rule.format === 'uri') return 'https://example.invalid/';
      if (rule.format === 'date-time') return '2026-01-01T00:00:00Z';
      const candidates = ['a'.repeat(rule.minLength || 1), '123', 'g1', 'ABC', 'US', 'en-US', 'a.b',
        'a@b.org', 'sub_a', 'global', ...[16, 22, 32, 43, 64].map(n => 'a'.repeat(n))];
      return candidates.find(text => !rule.pattern || new RegExp(rule.pattern, 'u').test(text));
    }
    default: return null;
  }
}

test('cada credencial e resposta de sucesso chega ao servidor local sem redirecionar ou enviar cookies', async t => {
  const { createServer } = await import('node:http');
  const requests: { url: string; method: string; headers: import('node:http').IncomingHttpHeaders; body: Buffer }[] = [];
  let reply: { status: number; value: unknown; text: boolean };
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk);
    requests.push({ url: req.url!, method: req.method!, headers: req.headers, body: Buffer.concat(chunks) });
    const { status, value, text } = reply;
    res.statusCode = status;
    if (status === 302) res.setHeader('Location', '/next');
    if (status === 302 || value === undefined) res.end();
    else if (value instanceof Uint8Array) res.end(value);
    else {
      res.setHeader('Content-Type', text ? 'text/plain' : 'application/json');
      res.end(text ? value : JSON.stringify(value));
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise<void>(resolve => server.close(() => resolve())));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const client = new FluxerHTTP({
    baseURL: 'http://127.0.0.1:' + address.port + '/api/v1',
    fetch(url, init) {
      assert.equal(init?.credentials, 'omit');
      assert.equal(init?.redirect, 'manual');
      return fetch(url, init);
    },
  });
  let count = 0;
  for (const id of fullOperations) {
    const spec = definitions[id];
    const data = sample(spec.request) as Data;
    if (spec.request.properties?.body) data.body = sample(spec.request.properties.body);
    const schemes: (string | undefined)[] = Object.keys(spec.credentials);
    if (!schemes.length) schemes.push(undefined);
    for (const scheme of schemes) for (const [code, rule] of Object.entries(spec.responses)) {
      const auth = scheme ? { scheme, token: 'offline' } : undefined;
      const text = id === 'execute_slack_webhook';
      const value = rule === 'empty' ? undefined : rule === 'binary' ? new Uint8Array([1, 2])
        : rule === 'redirect' ? { location: '/next' } : text ? 'ok' : sample(rule);
      reply = { status: Number(code), value, text };
      assert.deepEqual(await client.request(id, { ...data, auth } as never), value, id);
      assert.equal(requests.length, ++count, id);
      const sent = requests.at(-1)!;
      assert.equal(sent.method, spec.method, id);
      const url = new URL(sent.url, baseURL);
      const prefix = id === 'get_well_known_fluxer' ? '' : '/api/v1';
      assert.equal(url.pathname, prefix + spec.path.replace(/\{(\w+)\}/g,
        (_, k: string) => encodeURIComponent(String(data.path![k]))), id);
      for (const [key, item] of Object.entries(data.query ?? {})) assert.equal(url.searchParams.get(key), String(item), id);
      assert.equal(sent.headers.authorization, scheme === 'botToken' ? 'Bot offline'
        : scheme === 'oauth2Token' ? 'Bearer offline' : scheme ? 'offline' : undefined, id);
      assert.equal(sent.headers.cookie, undefined);
      if (spec.encoding === 'form') {
        const form = await new Response(sent.body.toString(), { headers: { 'content-type': sent.headers['content-type']! } }).formData();
        for (const [key, item] of Object.entries(data.body!)) assert.equal(form.get(key), String(item), id);
      } else if (data.body !== undefined) assert.deepEqual(JSON.parse(sent.body.toString()), data.body, id);
      else assert.equal(sent.body.length, 0, id);
    }
  }
  assert.equal(count, 662);
});

test('nenhuma operação aceita Authorization nos dados nem a omissão de um campo obrigatório', () => {
  let omissions = 0;
  for (const id of fullOperations) {
    const { request } = definitions[id];
    const data = sample(request) as Data;
    assert.throws(() => validateRequest(id, { ...data, header: { authorization: 'x' } }), FluxerValidationError, id);
    for (const group of ['path', 'query', 'header'] as const) {
      for (const key of request.properties?.[group]?.required ?? []) {
        const fields = { ...data[group] };
        delete fields[key];
        assert.throws(() => validateRequest(id, { ...data, [group]: fields }), FluxerValidationError, id);
        omissions++;
      }
    }
    if (request.required?.includes('body')) {
      assert.throws(() => validateRequest(id, { ...data, body: undefined }), FluxerValidationError, id);
      omissions++;
    }
  }
  assert.equal(fullOperations.length, 492);
  assert.equal(omissions, 514);
});

test('credenciais incompatíveis, segmentos e cabeçalhos extras falham antes do envio', async () => {
  let sent = 0;
  const client = new FluxerHTTP({ baseURL, fetch: async () => { sent++; throw new Error('unexpected'); } });
  for (const url of ['http://example.com', 'https://bot:secret@example.org', 'https://example.org/#x']) {
    assert.throws(() => new FluxerHTTP({ baseURL: url }), TypeError);
  }
  // @ts-expect-error Uma sessão de usuário não é um token de bot.
  await assert.rejects(client.request('list_user_gifts', { auth: bot }), FluxerValidationError);
  // @ts-expect-error Descoberta nunca aceita Authorization.
  await assert.rejects(client.request('get_well_known_fluxer', { auth: bot }), FluxerValidationError);
  // @ts-expect-error OAuth obrigatório.
  await assert.rejects(client.request('get_oauth2_userinfo'), FluxerValidationError);
  // @ts-expect-error Sem cabeçalhos arbitrários.
  await assert.rejects(client.request('list_user_gifts', { auth: session, header: { Authorization: 'x' } }), FluxerValidationError);
  await assert.rejects(client.request('list_user_gifts', { auth: session, header: { 'x-fluxer-capabilities': '\n' } }), FluxerValidationError);
  await assert.rejects(client.request('list_user_gifts', { auth: { ...session, token: 'Bot secret' } }), FluxerValidationError);
  await assert.rejects(client.request('get_invite', { path: { invite_code: '..' } }), TypeError);
  await assert.rejects(client.request('list_user_gifts', { auth: session, signal: AbortSignal.abort() }), { name: 'AbortError' });
  assert.equal(sent, 0);
});

test('a codificação preserva campos de formulário, arquivos, cabeçalhos e parâmetros repetidos', async () => {
  const sent: Request[] = [];
  const client = new FluxerHTTP({ baseURL, validation: 'request', fetch: async (url, init) => {
    sent.push(new Request(url, init));
    return Response.json({});
  } });
  await client.request('exchange_oauth2_token', { body: { grant_type: 'refresh_token', refresh_token: 'a+b&c' } });
  assert.equal((await sent[0]!.formData()).get('refresh_token'), 'a+b&c');
  assert.equal(sent[0]!.headers.has('authorization'), false);
  await client.request('send_message', { auth: bot, path: { channel_id: '123' }, body: { content: 'ok' },
    files: [{ name: 'a.txt', data: new Uint8Array([65]) }] });
  const multipart = await sent[1]!.formData();
  assert.equal(multipart.get('payload_json'), '{"content":"ok"}');
  assert.equal(await (multipart.get('files[0]') as Blob).text(), 'A');
  await client.request('list_user_gifts', { auth: session, header: { 'x-fluxer-capabilities': 'gift_links' } });
  assert.equal(sent[2]!.headers.get('x-fluxer-capabilities'), 'gift_links');
  await client.request('search_threads', { auth: bot, path: { channel_id: '1' }, query: { tag: ['1', '2'] } });
  assert.deepEqual(new URL(sent[3]!.url).searchParams.getAll('tag'), ['1', '2']);
  await client.request('get_current_user', { auth: oauth });
  assert.equal(sent[4]!.headers.get('authorization'), 'Bearer offline');
});

test('falhas HTTP, de rede e de decodificação omitem tokens, URL e corpo', async () => {
  const responses = [new Response('secret', { status: 429, headers: { 'retry-after': '3' } }),
    new Response('secret', { status: 302, headers: { location: 'https://other.invalid' } }), new Response('secret')];
  const client = new FluxerHTTP({ baseURL, fetch: async () => {
    const next = responses.shift();
    if (!next) throw new Error('secret');
    return next;
  } });
  for (const status of [429, 302, 200, 0]) {
    await assert.rejects(client.request('get_webhook_with_token', { path: { webhook_id: 1, token: 'secret' } }), error => {
      assert.doesNotMatch(String(error), /secret/);
      if (status === 200) return error instanceof FluxerValidationError;
      return error instanceof FluxerHTTPError && error.status === status && (status !== 429 || error.retryAfter === '3');
    });
  }
});

test('Slack aceita texto e GitHub envia somente os cabeçalhos de evento e entrega', async () => {
  const requests: Request[] = [];
  const client = new FluxerHTTP({ baseURL, fetch: async (url, init) => {
    requests.push(new Request(url, init));
    return String(url).endsWith('/slack') ? new Response('ok') : new Response(null, { status: 204 });
  } });
  const path = { webhook_id: '123', token: 'offline' };
  assert.equal(await client.request('execute_slack_webhook', { path, body: { text: 'test' } }), 'ok');
  const body = { sender: { id: 1, login: 'test', html_url: '', avatar_url: '' } };
  await client.request('execute_github_webhook', { path, body, header: { 'x-github-event': 'push', 'x-github-delivery': '1' } });
  assert.equal(requests[1]?.headers.get('x-github-event'), 'push');
  assert.equal(requests[1]?.headers.get('x-github-delivery'), '1');
  assert.equal(requests[1]?.headers.has('authorization'), false);
  await assert.rejects(client.request('execute_github_webhook', { path, body, header: { 'x-github-event': 'x\ny' } }), FluxerValidationError);
  assert.equal(requests.length, 2);
});
