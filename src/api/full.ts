import type { FullOperations } from './contracts.js';
import { definitions } from './definitions.js';
import { encodePath, type Data } from './path.js';
import { validateRequest, validateResponse, FluxerValidationError, type Definition } from './validation.js';

export type { FullOperations, Schemas } from './contracts.js';
export { validateRequest, validateResponse, FluxerValidationError };
export type FullOperation = keyof FullOperations;
export const fullOperations = Object.freeze(Object.keys(definitions) as FullOperation[]);
type Credential<S> = { scheme: S; token: string };
type Upload = { name: string; data: Blob | Uint8Array };
export type FullInput<K extends FullOperation> = FullOperations[K]['input'] & {
  signal?: AbortSignal;
  reason?: string;
  files?: FullOperations[K] extends { files: true } ? readonly Upload[] : never;
} & ([FullOperations[K]['auth']] extends [never] ? { auth?: never }
  : { auth: Credential<FullOperations[K]['auth']> });
export type FullOutput<K extends FullOperation> = FullOperations[K]['output'];

export class FluxerHTTPError extends Error {
  constructor(readonly operation: FullOperation, readonly status: number, readonly retryAfter: string | null = null) {
    super('Falha HTTP ' + status + ' em ' + operation + '.');
    this.name = 'FluxerHTTPError';
  }
}

interface Options {
  /** Versioned API endpoint of the trusted instance, including /api/v1. */
  baseURL: string | URL;
  fetch?: typeof fetch;
  validation?: 'request' | 'strict';
}

function authorize(operation: FullOperation, headers: Headers, auth?: Credential<string>) {
  const { credentials } = definitions[operation];
  if (auth === undefined && !Object.keys(credentials).length) return;
  if (!auth || typeof auth.scheme !== 'string' || !Object.hasOwn(credentials, auth.scheme)
    || typeof auth.token !== 'string' || !/^[\x21-\x7e]+$/.test(auth.token)) {
    throw new FluxerValidationError(operation, 'auth');
  }
  const prefix = auth.scheme === 'botToken' ? 'Bot ' : auth.scheme === 'oauth2Token' ? 'Bearer ' : '';
  headers.set('Authorization', prefix + auth.token);
}

function payload(encoding: Definition['encoding'], headers: Headers, body: unknown, files?: readonly Upload[]) {
  if (files !== undefined && (encoding !== 'files' || !Array.isArray(files))) throw new TypeError('Arquivos inválidos.');
  if (encoding === 'form') {
    const form = new FormData();
    for (const [key, value] of Object.entries(body as Record<string, unknown>)) form.set(key, String(value));
    return form;
  }
  if (files?.length) {
    const form = new FormData();
    form.set('payload_json', JSON.stringify(body));
    for (const [i, file] of files.entries()) {
      if (!file || typeof file.name !== 'string' || !file.name || /[\x00-\x1F]/.test(file.name)
        || !(file.data instanceof Blob || file.data instanceof Uint8Array)) throw new TypeError('Arquivo inválido.');
      const blob = file.data instanceof Blob ? file.data : new Blob([new Uint8Array(file.data)]);
      form.set('files[' + i + ']', blob, file.name);
    }
    return form;
  }
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    return JSON.stringify(body);
  }
}

/** Explicit, per-request credentials. This client never inherits a bot session. */
export class FluxerHTTP {
  readonly #base: string;
  readonly #fetch: typeof fetch;
  readonly #strict: boolean;

  constructor(options: Options) {
    const url = new URL(options.baseURL);
    const loopback = ['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(loopback && url.protocol === 'http:')
      || url.username || url.password || url.search || url.hash || /[?#]/.test(url.href)) {
      throw new TypeError('URL da instância inválida.');
    }
    this.#base = url.href.replace(/\/+$/, '');
    this.#fetch = options.fetch ?? globalThis.fetch;
    this.#strict = options.validation !== 'request';
  }

  request<K extends FullOperation>(operation: K, ...args: {} extends FullInput<K>
    ? [input?: FullInput<K>] : [input: FullInput<K>]): Promise<FullOutput<K>>;
  async request(operation: FullOperation, input: Data & {
    auth?: Credential<string>; files?: readonly Upload[]; reason?: string; signal?: AbortSignal;
  } = {}): Promise<unknown> {
    const { auth, signal, reason, files, ...data } = input;
    signal?.throwIfAborted();
    const checked: Data = validateRequest(operation, data);
    const spec = definitions[operation];
    const headers = new Headers();
    authorize(operation, headers, auth);
    for (const [key, value] of Object.entries(checked.header ?? {})) {
      if (value == null) continue;
      if (key !== 'x-fluxer-capabilities' || typeof value !== 'string' || /[^\x20-\x7e]/.test(value)) {
        throw new FluxerValidationError(operation, 'header');
      }
      headers.set(key, value);
    }
    if (reason !== undefined) headers.set('X-Audit-Log-Reason', encodeURIComponent(reason));
    const body = payload(spec.encoding, headers, checked.body, files);
    const { path, query } = encodePath(spec.path, checked);
    const base = operation === 'get_well_known_fluxer' ? new URL(this.#base).origin : this.#base;
    const url = base + path + (query.size ? '?' + query : '');
    let response: Response;
    try {
      response = await this.#fetch(url, { method: spec.method, body, headers, signal, redirect: 'manual', credentials: 'omit' });
    } catch {
      signal?.throwIfAborted();
      throw new FluxerHTTPError(operation, 0);
    }
    const { status } = response;
    const variant = spec.responses[status];
    if (!variant || variant === 'redirect' || variant === 'empty') {
      await response.body?.cancel();
      if (!variant) throw new FluxerHTTPError(operation, status, response.headers.get('retry-after'));
      if (variant === 'empty') return;
      const location = response.headers.get('location');
      if (!location) throw new FluxerValidationError(operation, 'location');
      return { location };
    }
    if (variant === 'binary') return new Uint8Array(await response.arrayBuffer());
    let output: unknown;
    try { output = await response.json(); }
    catch {
      signal?.throwIfAborted();
      throw new FluxerValidationError(operation, 'output');
    }
    return this.#strict ? validateResponse(operation, output, status) : output;
  }
}
