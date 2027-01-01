import test from 'node:test';
import assert from 'node:assert/strict';
import { CommandContext, MemoryStore } from '../src/index.js';
import { Runtime, registerBuiltins } from '../src/functions.js';
import { MockTransport, mockMessage } from '../src/testing.js';
import { deepEqual } from '../src/functions/builtins/language/common.js';

const runtime = registerBuiltins(new Runtime());
const ctx = new CommandContext({ message: mockMessage('!sets'), command: { name: 'sets' },
  transport: new MockTransport(), store: new MemoryStore(), cooldown: () => 0 });
const run = (code: string) => runtime.execute(runtime.compile(code), ctx);

test('conjuntos preservam ordem, tipos, igualdade estrutural e a primeira referência', async () => {
  const records = [{ a: 1, b: [{ c: 2 }] }, { b: [{ c: 2 }], a: 1 }, 1, '1', null, false,
    -0, 0, [], {}, [1], ['1'], NaN, { a: 'x,b:string:y' }, { a: 'x', b: 'y' }];
  const has = (list: unknown[], x: unknown) => list.some(v => deepEqual(v, x));
  const unique = (list: unknown[]) => list.filter((x, i) => !has(list.slice(0, i), x));
  for (let i = 0; i <= records.length; i++) {
    const left = records.slice(0, i), right = records.slice(i);
    ctx.vars.set('a', left);
    ctx.vars.set('b', right);
    assert.deepEqual(await run('$arrayUnique[$get[a]]'), unique(left));
    assert.deepEqual(await run('$arrayUnion[$get[a];$get[b]]'), unique(records));
    assert.deepEqual(await run('$arrayIntersection[$get[a];$get[b]]'), unique(left).filter(v => has(right, v)));
    assert.deepEqual(await run('$arrayDifference[$get[a];$get[b]]'), unique(left).filter(v => !has(right, v)));
  }
  await assert.rejects(run('$arrayUnion[$range[1;501];$range[1;500]]'), (error: unknown) => error instanceof Error && (error.cause as { code: string }).code === 'ARRAY_SET');
});

test('range usa inteiros exatos mesmo ao atravessar o limite de um produto intermediário', async () => {
  assert.deepEqual(await run('$range[-9007199254740991;9007199254740991;6004799503160660]'),
    [-9007199254740991, -3002399751580331, 3002399751580329, 9007199254740989]);
  assert.deepEqual(await run('$range[5;1;-2]'), [5, 3, 1]);
  await assert.rejects(run('$range[1;1001]'), (error: unknown) => error instanceof Error && (error.cause as { code: string }).code === 'RANGE');
});
