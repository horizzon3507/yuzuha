import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const base = pathToFileURL(resolve(process.argv[2] ?? '.', 'dist') + '/');
const { MemoryStore, MemberCache } = await import(new URL('index.js', base));
const { VariableService } = await import(new URL('services/variables.js', base));
const { variableKey } = await import(new URL('domain/state.js', base));
const results = [];
async function measure(name, count, run) {
  const samplesMs = [];
  global.gc?.();
  for (let i = 0; i < 8; i++) {
    const start = performance.now();
    for (let j = 0; j < count; j++) await run();
    samplesMs.push((performance.now() - start) / count);
  }
  const [firstMs, ...steady] = samplesMs;
  results.push({ name, count, firstMs, medianMs: steady.sort((a, b) => a - b)[3], samplesMs });
}
for (const size of [10000, 100000]) {
  const store = new MemoryStore();
  const data = new VariableService(store, { guildID: '1', authorID: '2' });
  const key = i => 'item:' + String(i).padStart(6, '0');
  await store.update(state => {
    for (let i = 0; i < size; i++) state.variables[variableKey('guild', '1', key(i))] = i;
  });
  await measure('query/' + size, 1, async () => {
    const result = await data.query('guild', { prefix: 'item:', after: key(size - 27), limit: 25 });
    assert.equal(result.entries.length, 25);
    assert.equal(result.entries.at(-1).value, size - 2);
    assert.equal(result.nextCursor, key(size - 2));
  });
}
const cache = new MemberCache({ max: 10000, ttlMs: 60000, now: () => 0 });
function put(id) { cache.set('1', id, { id, owner: false, permissions: 0n, rank: 1 }); }
for (let i = 0; i < 10000; i++) put(String(i));
let index = 10000;
await measure('member/evict', 100, () => {
  const id = String(index++);
  put(id);
  assert.equal(cache.get('1', id).id, id);
  assert.equal(cache.size, 10000);
});
await measure('member/invalidate', 10, () => {
  const id = String(index - 1);
  cache.invalidateMember('1', id);
  assert.equal(cache.get('1', id), undefined);
  put(id);
});
console.log(JSON.stringify({ node: process.version, results }, null, 2));
