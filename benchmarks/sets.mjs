import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { cpus } from 'node:os';

const base = pathToFileURL(resolve(process.argv[2] ?? '.', 'dist') + '/');
const { registerBuiltins, Runtime } = await import(new URL('functions.js', base));
const { CommandContext, MemoryStore } = await import(new URL('index.js', base));
const { mockMessage, MockTransport } = await import(new URL('testing.js', base));
const runtime = registerBuiltins(new Runtime());
const ctx = new CommandContext({ message: mockMessage('!sets'), command: { name: 'sets' },
  transport: new MockTransport(), store: new MemoryStore(), cooldown: () => 0 });
const results = [];
for (const [name, leftSize, rightSize, size] of [
  ['arrayUnique', 3000, 0, 3000], ['arrayUnion', 500, 500, 1000],
  ['arrayIntersection', 500, 500, 0], ['arrayDifference', 500, 500, 500],
]) {
  const records = (n, offset) => Array.from({ length: n }, (_, i) => ({ id: offset + i, active: true }));
  const left = records(leftSize, 0), right = records(rightSize, leftSize);
  ctx.vars.set('a', left);
  ctx.vars.set('b', right);
  const program = runtime.compile('$' + name + '[$get[a]' + (rightSize ? ';$get[b]' : '') + ']');
  const run = async () => {
    const items = await runtime.execute(program, ctx);
    assert.equal(items.length, size);
    assert.equal(items.at(-1)?.id, size ? size - 1 : undefined);
  };
  await run();
  global.gc?.();
  const samplesMs = [];
  for (let i = 0; i < 11; i++) {
    const start = performance.now();
    await run();
    samplesMs.push(performance.now() - start);
  }
  const sorted = [...samplesMs].sort((a, b) => a - b);
  results.push({ name, leftSize, rightSize, medianMs: sorted[5], p95Ms: sorted[10], samplesMs });
}
console.log(JSON.stringify({ node: process.version, cpu: cpus()[0].model, results }, null, 2));
