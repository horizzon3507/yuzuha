// Both checkouts must be built. Run each process alone and alternate the order.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const current = fileURLToPath(new URL('../', import.meta.url));
if (!process.argv[2]) throw new Error('Uso: node benchmarks/paired.mjs <checkout-base>');
const base = resolve(process.argv[2]);
const script = 'benchmarks/run.mjs';
assert.equal(readFileSync(resolve(current, script), 'utf8'), readFileSync(resolve(base, script), 'utf8'),
  'Use a mesma carga nos dois diretórios.');
const run = cwd => JSON.parse(execFileSync(process.execPath, [
  '--expose-gc', script, '--iterations', '3000', '--samples', '9', '--json',
], { cwd, encoding: 'utf8' }));
const before = [], after = [];
for (let i = 0; i < 3; i++) {
  if (i % 2 === 0) before.push(run(base));
  after.push(run(current));
  if (i % 2) before.push(run(base));
}
const reference = before[0];
for (const report of [...before, ...after]) {
  for (const key of ['config', 'node', 'platform', 'cpu', 'arch', 'gc']) assert.deepEqual(report[key], reference[key]);
  const workload = row => [row.name, row.operations, row.concurrency];
  assert.deepEqual(report.results.map(workload), reference.results.map(workload));
}
function median(values) { return values.sort((a, b) => a - b)[Math.floor(values.length / 2)]; }
function summary(reports, index) {
  const rows = reports.map(r => r.results[index]);
  const medianMs = median(rows.map(row => row.medianMs));
  return { medianMs, opsPerSecond: reference.config.iterations * 1000 / medianMs,
    p95Ms: median(rows.map(row => row.p95Ms)), heapBytes: median(rows.map(row => row.heapDeltaBytes)),
    rssBytes: median(rows.map(row => row.rssDeltaBytes)) };
}
const scenarios = reference.results.map(({ name }, index) => {
  const a = summary(before, index), b = summary(after, index);
  return { name, before: a, after: b, ratio: b.opsPerSecond / a.opsPerSecond };
});
const mean = Math.exp(scenarios.reduce((sum, row) => sum + Math.log(row.ratio), 0) / scenarios.length);
console.log(JSON.stringify({ geometricMean: mean, scenarios, before, after }, null, 2));
