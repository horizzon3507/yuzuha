// Differential checks only use generated programs and isolated, offline contexts.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

if (!process.argv[2]) throw new Error('Uso: node scripts/compare-runtime.mjs <checkout-base>');
async function fixture(dir) {
  const base = pathToFileURL(resolve(dir, 'dist') + '/');
  const { CommandContext, MemoryStore } = await import(new URL('index.js', base));
  const { MockTransport, mockMessage } = await import(new URL('testing.js', base));
  const { functions } = await import(new URL('functions.js', base));
  const runtime = functions(), transport = new MockTransport(), store = new MemoryStore();
  return async (source, vars) => {
    const ctx = new CommandContext({ transport, store, message: mockMessage('!offline'), command: { name: 'offline' }, cooldown: () => 0 });
    for (const [key, value] of Object.entries(vars)) ctx.vars.set(key, structuredClone(value));
    let program;
    try {
      program = runtime.compile(source, 'generated.yz');
      const result = await runtime.execute(program, ctx);
      return { program, result, vars: [...ctx.vars] };
    } catch (error) {
      return { program, error: [error.code, error.message, error.offset, error.file] };
    } finally {
      assert.equal(transport.messages.length, 0);
    }
  };
}

const before = await fixture(process.argv[2]), after = await fixture(fileURLToPath(new URL('../', import.meta.url)));
const seed = 37091;
let state = seed, programs = 0, errors = 0;
function choose(values) {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return values[state % values.length];
}
async function compare(source, vars = {}) {
  const a = await before(source, vars), b = await after(source, vars);
  assert.deepEqual(b, a, 'Diferença no caso ' + programs + ': ' + source);
  if (a.error) errors++;
  programs++;
}
const literals = ['\\$', '\\;', '雪', 'café', 'e\u0301', '👩🏽‍💻', '\n', '\r\n', '\u2028', '0', 'false', '=', '>=', '==', '   ', '\\[', '\\]', '$get[data]'];
for (let i = 0; i < 1500; i++) {
  const condition = Array.from({ length: 8 }, () => choose(literals)).join('');
  const expr = '$if[' + condition + ';$math[1;+;1];$get[data]]';
  await compare(choose([expr, '$let[x;' + expr + ']$get[x]', expr.slice(0, -1), expr + ']', '$trim[' + expr + ']']),
    { data: '$reply[texto]$bad[' });
  await compare('$range[' + choose([-10, -1, -0, 2, 13]) + ';' + choose([-7, 0, 5, 20]) + ';' + choose([-3, -1, 0, 1, 2]) + ']');
}
const pool = [0, -0, 1, '1', true, null, {}, [], [0], ['1'], { a: 1, b: 2 }, { b: 2, a: 1 }, { a: [';', ':'] }];
for (let i = 0; i < 500; i++) {
  const items = () => Array.from({ length: 20 }, () => choose(pool));
  const vars = { a: items(), b: items() };
  await compare('$arrayUnique[$get[a]]', vars);
  for (const name of ['Union', 'Intersection', 'Difference']) await compare('$array' + name + '[$get[a];$get[b]]', vars);
}
for (const depth of [62, 63, 64, 65, 66]) await compare('$trim['.repeat(depth) + 'x' + ']'.repeat(depth));
console.log(JSON.stringify({ seed, programs, matchedErrors: errors, transportMessages: 0, differences: 0 }));
