import test from 'node:test';
import assert from 'node:assert/strict';
import { CommandContext, MemoryStore } from '../src/index.js';
import { Runtime } from '../src/functions.js';
import { MockTransport, mockMessage } from '../src/testing.js';

const define = (name: string, value: number, aliases?: string[]) => ({
  name, category: 'plugin', minArgs: 0, maxArgs: 0, usage: '$' + name, description: 'Plugin', aliases, execute: () => value,
});

test('fork isola pai, filhos, aliases e cache após remover e registrar novamente', async () => {
  const ctx = new CommandContext({ message: mockMessage('!test'), command: { name: 'test' },
    transport: new MockTransport(), store: new MemoryStore(), cooldown: () => 0 });
  const parent = new Runtime().register(define('alpha', 1, ['beta']));
  const child = parent.fork(), sibling = parent.fork();
  const program = parent.compile('$beta');
  assert.equal(await child.execute(program, ctx), 1);
  child.unregisterAll(['$BETA', 'alpha', 'inexistente']).register(define('beta', 2));
  parent.register(define('gamma', 3));
  assert.equal(await child.execute(program, ctx), 2);
  assert.equal(await sibling.execute(program, ctx), 1);
  assert.equal(await parent.execute(program, ctx), 1);
  assert.throws(() => child.compile('$alpha'));
  assert.throws(() => sibling.compile('$gamma'));
  assert.throws(() => parent.registerAll([define('delta', 4), define('BETA', 5)]));
  assert.throws(() => parent.compile('$delta'));
  const grandchild = sibling.fork();
  sibling.registerAll([define('delta', 4)]);
  assert.throws(() => grandchild.compile('$delta'));
  assert.equal(await sibling.execute(sibling.compile('$delta'), ctx), 4);
});
