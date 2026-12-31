import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { functions } = await import(pathToFileURL(resolve(process.argv[2] ?? '.', 'dist/functions.js')));
const runtime = functions();
const calls = Array.from({ length: 1000 }, (_, i) => ({ name: 'extra' + i, minArgs: 0, maxArgs: 0,
  description: 'Example', category: 'example', usage: '$extra' + i, execute() { return 42; } }));
const size = runtime.functions().length;
runtime.registerAll(calls.slice(0, 1000 - size));
assert.equal(runtime.functions().length, 1000);
const results = [];
for (const [name, count, run] of [
  ['fork', 300, () => runtime.fork()],
  ['fork/register', 100, () => { const copy = runtime.fork(); copy.registerAll([calls.at(-1)]); return copy; }],
  ['fork/remove', 25, () => { const copy = runtime.fork(); copy.unregisterAll(calls.slice(0, 200).map(c => c.name)); return copy; }],
]) {
  const samplesMs = [];
  for (let sample = -1; sample < 9; sample++) {
    global.gc?.();
    const start = performance.now();
    let copy;
    for (let index = 0; index < count; index++) copy = run();
    const elapsed = performance.now() - start;
    assert.equal(copy.functions().length, name === 'fork' ? 1000 : name === 'fork/register' ? 1001 : 800);
    assert.equal(runtime.functions().length, 1000);
    if (sample >= 0) samplesMs.push(elapsed);
  }
  results.push({ name, count, medianMs: [...samplesMs].sort((a, b) => a - b)[4], samplesMs });
}
console.log(JSON.stringify({ node: process.version, results }, null, 2));
