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

export function encodePath(template: string, input: Data) {
  const path = template.replace(/\{(\w+)\}/g, (_, name: string) => segment(input.path?.[name], name));
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(input.query ?? {})) {
    if (value == null) continue;
    for (const part of Array.isArray(value) ? value : [value]) query.append(name, parameter(part, name));
  }
  return { path, query };
}
