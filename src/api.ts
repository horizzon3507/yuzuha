import type { REST, RequestOptions } from '@fluxerjs/rest';
import type { Operations } from './api/contracts.js';
import { routes } from './api/routes.js';

export type { Operations, Schemas } from './api/contracts.js';
export type Operation = keyof Operations;
export type ApiInput<K extends Operation> = Operations[K]['input'] & {
  signal?: AbortSignal;
  reason?: string;
  files?: typeof routes[K] extends { multipart: true } ? RequestOptions['files'] : never;
};
export type ApiOutput<K extends Operation> = Operations[K]['output'];
type Rest = Pick<REST, 'get' | 'post' | 'put' | 'patch' | 'delete'>;

export const operations = Object.freeze(Object.keys(routes) as Operation[]);

function parameter(value: unknown, name: string): string {
  if (typeof value === 'string' || typeof value === 'boolean' || typeof value === 'number' && Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value))) {
    return String(value);
  }
  throw new TypeError('Parâmetro HTTP inválido: ' + name);
}

function segment(value: unknown, name: string): string {
  if (typeof value !== 'string' && !Number.isSafeInteger(value)) throw new TypeError('Segmento de rota inválido: ' + name);
  const text = parameter(value, name);
  if (!text || text === '.' || text === '..' || /[\\/\x00-\x1F]/.test(text)) {
    throw new TypeError('Segmento de rota inválido: ' + name);
  }
  return encodeURIComponent(text);
}

/** Native, trusted code only. Uses the existing SDK client for authentication and rate limits. */
export class FluxerAPI {
  constructor(private readonly client: { readonly rest: Rest },
    private readonly options: { validation?: 'basic' | 'request' | 'strict' } = {}) {}

  request<K extends Operation>(operation: K, ...args: {} extends ApiInput<K>
    ? [input?: ApiInput<K>] : [input: ApiInput<K>]): Promise<ApiOutput<K>>;
  async request(operation: Operation, input: {
    path?: Record<string, unknown>; query?: Record<string, unknown>; body?: unknown;
    signal?: AbortSignal; reason?: string; files?: RequestOptions['files'];
  } = {}): Promise<unknown> {
    if (!Object.hasOwn(routes, operation)) throw new TypeError('Operação HTTP desconhecida.');
    const spec = routes[operation];
    input.signal?.throwIfAborted();
    const validation = this.options.validation ?? 'basic';
    const validator = validation === 'basic' ? undefined : await import('./api/validation.js');
    if (validator) {
      const { files, reason, signal, ...data } = input;
      input = { ...validator.validateRequest(operation, data), files, reason, signal };
      signal?.throwIfAborted();
    }
    const path = spec.path.replace(/\{(\w+)\}/g, (_, name: string) => segment(input.path?.[name], name));
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(input.query ?? {})) {
      if (value == null) continue;
      for (const part of Array.isArray(value) ? value : [value]) query.append(name, parameter(part, name));
    }
    if ('requiredQuery' in spec) {
      for (const name of spec.requiredQuery) if (!query.has(name)) throw new TypeError('Consulta obrigatória: ' + name);
    }
    if ('body' in spec && input.body === undefined) throw new TypeError('Corpo obrigatório: ' + operation);
    if (input.files && !('multipart' in spec)) throw new TypeError('Operação sem suporte a arquivos.');
    const options: RequestOptions = { auth: spec.auth === 'bot', signal: input.signal, body: input.body, files: input.files };
    if (input.reason !== undefined) options.headers = { 'X-Audit-Log-Reason': encodeURIComponent(input.reason) };
    const output = await this.client.rest[spec.method](query.size ? path + '?' + query : path, options);
    return validation === 'strict' ? validator!.validateResponse(operation, output) : output;
  }
}

export { onGatewayDispatch } from './infrastructure/fluxer/dispatch.js';
export type { DispatchName } from './domain/gateway.js';
