export function text(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') return JSON.stringify(value) ?? '';
  return String(value);
}

// A line break is valid only in the whitespace immediately around the operator.
function comparison(value: string): RegExpExecArray | null {
  const firstBreak = value.search(/[\r\n\u2028\u2029]/);
  if (firstBreak === -1) return /==|!=|>=|<=|>|</.exec(value);
  const left = value.slice(0, firstBreak).trimEnd();
  const right = value.slice(firstBreak).trimStart();
  const before = /(==|!=|>=|<=|>|<)$/.exec(left);
  if (before && !/[\r\n\u2028\u2029]/.test(right)) return before;
  const after = /^(==|!=|>=|<=|>|<)/.exec(right);
  if (!after || /[\r\n\u2028\u2029]/.test(right.slice(after[0].length).trimStart())) return null;
  after.index = value.length - right.length;
  return after;
}

export function truthy(value: unknown): boolean {
  if (typeof value === 'string') {
    const match = /[<>=]/.test(value) ? comparison(value) : null;
    if (match) {
      const left = value.slice(0, match.index).trim(), right = value.slice(match.index + match[0].length).trim();
      switch (match[0]) {
        case '==': return left === right;
        case '!=': return left !== right;
        case '>': return Number(left) > Number(right);
        case '<': return Number(left) < Number(right);
        case '>=': return Number(left) >= Number(right);
        case '<=': return Number(left) <= Number(right);
      }
    }
    return !['', 'false', '0', 'null', 'undefined'].includes(value.trim().toLowerCase());
  }
  return Boolean(value);
}
