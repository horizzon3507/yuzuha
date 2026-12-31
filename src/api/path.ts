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

export interface Data {
  path?: Record<string, unknown>;
  query?: Record<string, unknown>;
  header?: Record<string, unknown>;
  body?: unknown;
}

export function encodeHeaders(operation: string, header?: Data['header']) {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(header ?? {})) {
    const allowed = operation === 'execute_github_webhook' && (key === 'x-github-event' || key === 'x-github-delivery')
      || operation === 'list_user_gifts' && key === 'x-fluxer-capabilities';
    if (!allowed) throw new TypeError('Cabeçalho HTTP desconhecido.');
    if (value == null) continue;
    if (typeof value !== 'string' || /[^\x20-\x7e]/.test(value)) throw new TypeError('Cabeçalho HTTP inválido.');
    result[key] = value;
  }
  return result;
}

export function encodePath(template: string, input: Data) {
  const path = template.replace(/\{(\w+)\}/g, (_, name: string) => segment(input.path?.[name], name));
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(input.query ?? {})) {
    if (value == null) continue;
    for (const part of Array.isArray(value) ? value : [value]) query.append(name, parameter(part, name));
  }
  return { path, query };
}
