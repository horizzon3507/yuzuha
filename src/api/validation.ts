import type { FullOperations } from './contracts.js';
import { encodePath, type Data } from './path.js';
import { definitions, schemas } from './definitions.js';

type ID = keyof FullOperations;
export interface Rule {
  type?: string | string[];
  ref?: string;
  format?: string;
  pattern?: string;
  anyOf?: Rule[];
  oneOf?: Rule[];
  allOf?: Rule[];
  enum?: unknown[];
  const?: unknown;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  items?: Rule;
  properties?: Record<string, Rule>;
  propertyNames?: Rule;
  additionalProperties?: boolean | Rule;
  required?: string[];
}
export interface Definition {
  method: string;
  path: string;
  credentials: Record<string, string[]>;
  encoding?: 'files' | 'form' | 'json';
  request: Rule;
  responses: Record<string, Rule | 'binary' | 'redirect' | 'empty'>;
}

const patterns = new Map<string, RegExp>();
function matches(pattern: string, value: string) {
  let re = patterns.get(pattern);
  if (!re) patterns.set(pattern, re = new RegExp(pattern, 'u'));
  return re.test(value);
}

export class FluxerValidationError extends TypeError {
  constructor(readonly operation: ID, readonly field: string) {
    super('Contrato HTTP inválido em ' + operation + ' (' + field + ').');
    this.name = 'FluxerValidationError';
  }
}

// Only schema field names and array offsets may enter diagnostics. Map keys can be secrets.
function check(rule: Rule, value: unknown, path: string, input: boolean, depth = 0): string | undefined {
  if (depth > 96) return path;
  const nested = (r: Rule, v = value, p = path) => check(r, v, p, input, depth + 1);
  if (rule.ref) {
    if (schemas[rule.ref]!.format === 'int64') {
      const signed = rule.ref === 'Int64Type';
      const text = String(value);
      if (!/^-?\d{1,20}$/.test(text)) return path;
      const integer = BigInt(text);
      if (signed ? integer < -(1n << 63n) || integer >= 1n << 63n : integer < 0n || integer >= 1n << 64n) return path;
    }
    const error = nested(schemas[rule.ref]!);
    if (error) return error;
  }
  if (rule.anyOf && !rule.anyOf.some(r => !nested(r))) return path;
  if (rule.oneOf && rule.oneOf.filter(r => !nested(r)).length !== 1) return path;
  if (rule.allOf?.some(r => nested(r))) return path;
  if (rule.enum && !rule.enum.includes(value) || Object.hasOwn(rule, 'const') && value !== rule.const) return path;
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  if (rule.type && !(Array.isArray(rule.type) ? rule.type.includes(type)
    : rule.type === 'integer' ? Number.isSafeInteger(value) : rule.type === type)) return path;
  if (rule.format === 'snowflake') {
    const text = String(value);
    if (!/^(0|[1-9]\d{0,18})$/.test(text) || text.length === 19 && text > '9223372036854775807') return path;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || rule.minimum !== undefined && value < rule.minimum
      || rule.maximum !== undefined && value > rule.maximum
      || rule.exclusiveMinimum !== undefined && value <= rule.exclusiveMinimum) return path;
  } else if (typeof value === 'string') {
    if (rule.minLength !== undefined || rule.maxLength !== undefined) {
      let length = 0;
      for (const _ of value) if (++length > (rule.maxLength ?? Infinity)) return path;
      if (length < (rule.minLength ?? 0)) return path;
    }
    if (rule.pattern && !matches(rule.pattern, value) || rule.format === 'uri' && !URL.canParse(value)) return path;
  } else if (Array.isArray(value)) {
    if (value.length < (rule.minItems ?? 0) || value.length > (rule.maxItems ?? Infinity)) return path;
    if (rule.items) for (let i = 0; i < value.length; i++) {
      if (!Object.hasOwn(value, i)) return path;
      const error = nested(rule.items, value[i], path + '[' + i + ']');
      if (error) return error;
    }
  } else if (value !== null && typeof value === 'object') {
    for (const key of rule.required ?? []) {
      if (!Object.hasOwn(value, key) || (value as Record<string, unknown>)[key] === undefined) return path + '.' + key;
    }
    if (!rule.properties && rule.additionalProperties === undefined && !rule.propertyNames) return;
    for (const [key, child] of Object.entries(value)) {
      if (child === undefined && input) continue;
      if (rule.propertyNames && nested(rule.propertyNames, key)) return path;
      const known = rule.properties && Object.hasOwn(rule.properties, key);
      const sub = known ? rule.properties![key] : rule.additionalProperties;
      if (sub === false || input && !known && sub === undefined && rule.properties) return path;
      if (sub && sub !== true) {
        const error = nested(sub, child, path + (known ? '.' + key : '.*'));
        if (error) return error;
      }
    }
  }
}

function definition(operation: ID) {
  if (typeof operation !== 'string' || !Object.hasOwn(definitions, operation)) throw new TypeError('Operação HTTP desconhecida.');
  return definitions[operation];
}

// Validate the same plain data that will go on the wire. Never invoke getters or toJSON.
function snapshot(value: unknown, operation: ID, depth = 0, budget = { left: 250_000 }): unknown {
  const invalid = () => new FluxerValidationError(operation, 'input');
  if (depth > 64 || --budget.left < 0) throw invalid();
  if (value === null || typeof value === 'boolean' || typeof value === 'string'
    || typeof value === 'number' && Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value))) return value;
  if (typeof value !== 'object') throw invalid();
  const array = Array.isArray(value);
  if (!array && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) throw invalid();
  const copy: Record<string, unknown> = Object.create(null);
  const keys = Object.keys(value);
  if (array && keys.length !== value.length) throw invalid();
  for (const [index, key] of keys.entries()) {
    if (array && key !== String(index)) throw invalid();
    const prop = Object.getOwnPropertyDescriptor(value, key)!;
    if (!Object.hasOwn(prop, 'value')) throw invalid();
    if (prop.value === undefined && !array) continue;
    copy[key] = snapshot(prop.value, operation, depth + 1, budget);
  }
  return array ? Object.values(copy) : { ...copy };
}

export function prepareRequest(operation: ID, data: unknown) {
  const spec = definition(operation);
  const value = snapshot(data, operation);
  const error = check(spec.request, value, 'input', true);
  if (error) throw new FluxerValidationError(operation, error);
  if (operation === 'list_messages') {
    const query = (value as FullOperations['list_messages']['input']).query;
    if (query && (query.limit !== undefined && !/^(?:[1-9]\d?|100)$/.test(query.limit)
      || [query.before, query.after, query.around].filter(v => v !== undefined).length > 1)) {
      throw new FluxerValidationError(operation, 'input.query');
    }
  }
  const checked = value as Data;
  const capabilities = checked.header?.['x-fluxer-capabilities'];
  if (capabilities != null && (typeof capabilities !== 'string' || /[^\x20-\x7e]/.test(capabilities))) {
    throw new FluxerValidationError(operation, 'input.header.x-fluxer-capabilities');
  }
  try {
    const { path, query } = encodePath(spec.path, checked);
    for (const name of spec.request.properties?.query?.required ?? []) {
      if (!query.has(name)) throw new FluxerValidationError(operation, 'input.query.' + name);
    }
    return { checked, path, query };
  } catch (error) {
    if (error instanceof FluxerValidationError) throw error;
    throw new FluxerValidationError(operation, 'input.path');
  }
}

export function validateRequest<K extends ID>(operation: K, data: unknown): FullOperations[K]['input'] {
  return prepareRequest(operation, data).checked as FullOperations[K]['input'];
}

export function validateResponse<K extends ID>(operation: K, value: unknown, status?: number): FullOperations[K]['output'] {
  const responses = definition(operation).responses;
  const variants = status === undefined ? Object.values(responses) : [responses[status]];
  let field = 'output';
  for (const rule of variants) {
    if (!rule) continue;
    if (typeof rule === 'object') {
      const error = check(rule, value, 'output', false);
      if (error) { field = error; continue; }
    } else if (rule === 'empty' && value !== undefined
      || rule === 'binary' && !(value instanceof Uint8Array)
      || rule === 'redirect' && typeof (value as { location?: unknown } | null)?.location !== 'string') continue;
    return value as FullOperations[K]['output'];
  }
  throw new FluxerValidationError(operation, field);
}
