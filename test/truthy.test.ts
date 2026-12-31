import test from 'node:test';
import assert from 'node:assert/strict';
import { truthy } from '../src/functions/runtime/values.js';

function previous(input: string): boolean {
  const match = /^(.*?)\s*(==|!=|>=|<=|>|<)\s*(.*?)$/.exec(input);
  if (!match) return !['', 'false', '0', 'null', 'undefined'].includes(input.trim().toLowerCase());
  const a = match[1]!.trim(), b = match[3]!.trim();
  switch (match[2]) {
    case '==': return a === b;
    case '!=': return a !== b;
    case '>': return +a > +b;
    case '>=': return +a >= +b;
    case '<': return +a < +b;
    default: return +a <= +b;
  }
}

test('comparações mantêm operadores, espaços e quebras de linha sem retrocesso quadrático', () => {
  const parts = ['a', '0', '1', 'false', ' ', '\r\n', '\u2028', '\u2029', '==', '!=', '=', '<', '<=', '>', '>=', '!', ''];
  for (const a of parts) for (const b of parts) for (const c of parts) for (const d of parts) {
    const input = a + b + c + d;
    assert.equal(truthy(input), previous(input), JSON.stringify(input));
  }
  assert.equal(truthy(' '.repeat(99_990) + '='), true);
});
