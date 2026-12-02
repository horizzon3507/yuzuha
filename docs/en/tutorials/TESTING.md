# Test a command without a token

Verify a command's observable reply through the real dispatch path.
`createTestBot`, available from `yuzuha/testing`, sets up a mock transport,
state, and a controllable clock. It does not connect to the gateway or
validate real credentials.

## Define a small unit to test

This command takes an optional name and replies through the context:

```ts
import { arg, defineCommand } from 'yuzuha';

export const hello = defineCommand({
  name: 'hello',
  args: { nome: arg.text().default('mundo') },
  async run(ctx) {
    await ctx.reply(`Olá, ${ctx.args.get('nome')}!`);
  },
});
```

Send a message through the fixture rather than calling `run` directly when
the test needs to verify parsing, guards, and routing. Dispatch goes through
those steps before calling the handler.

## Set up the fixture and check the reply

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestBot } from 'yuzuha/testing';
import { hello } from '../commands/hello.js';

test('hello responde com o argumento informado', async t => {
  const fixture = createTestBot({ commands: [hello] });
  t.after(() => fixture.destroy());

  const outcome = await fixture.send('!hello Ana');

  assert.equal(outcome, 'success');
  assert.equal(fixture.messages.at(-1)?.payload.content, 'Olá, Ana!');
  assert.deepEqual(fixture.errors, []);
});
```

Each test gets its own fixture. Register cleanup as soon as you create it so
cleanup runs even if an assertion fails. Do not rely on test order or reuse
a production store.

## Cover different scenarios

| Scenario | What to verify |
|---|---|
| Argument provided | Reply content and the `success` result |
| Argument omitted | Documented fallback or rejection of missing required input |
| Different prefix | Command ignored, with no replies or side effects |
| Invalid flag | Parsing error without running the handler |
| Guard rejection | Protected action does not occur, and the expected error is raised |
| Two concurrent updates | Both increments are present in state |
| Shutdown | Resources are released and no tasks are left hanging |

Moderation requires separate cases for the author, bot, hierarchy, and partial
failure. If an action has already been applied before a persistence failure,
the handler must not repeat it, and the test needs to verify that it isn't
repeated. This differs from a failure before the action takes place.

## Control the clock and mock services

For cooldowns, TTL, and tasks, use the fixture's controllable clock instead
of waiting. For HTTP and resources, inject the appropriate mocks. For music,
`MockMusicBackend` and `mockTrack` model queues and events without a real
Lavalink node.

## Keep offline tests separate from live validation

The tests verify behavior against mocked contracts. Remote permissions,
connecting to Fluxer, and publishing real audio require separate integration
checks that should not run automatically in the offline suite.

See the [package test suite and smoke test](../TESTING.md),
[framework contracts](../FRAMEWORK.md), and
[complete first-command tutorial](FIRST-COMMAND.md).
