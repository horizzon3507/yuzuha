# Testing and validation

The tests exercise the core without a token, following the same dispatch,
runtime, and moderation paths as normal execution. The transport simulates
API responses, and stores use memory or temporary directories.

## Repository checks

```sh
npm ci
npm run check
npm run smoke:package
```

Run the commands in this table from the repository root.

| Command | What it checks |
|---|---|
| `npm run typecheck` | Strict TypeScript checking, including examples |
| `npm run check:architecture` | Dependencies between local layers |
| `npm test` | Behavior of the domain, runtime, bot, CLI, adapter, and stores |
| `npm run build` | ESM output, declarations, and source maps; clears `dist` first |
| `npm run docs:generate` | Regenerates the reference from internal metadata |
| `npm run check:docs` | Local Markdown links and version consistency across the manifest, lockfile, and changelog |
| `npm run check:editor` | Checks the extension's types against the VS Code API after building |
| `npm run check` | Runs the checks above and detects stale generated reference docs |
| `npm run smoke:package` | Packages, installs, and tests in isolated JS/TS consumer projects |

`smoke:package` needs the npm registry to install consumer dependencies. It
creates temporary fixtures, removes them when done, and checks public
imports, SDK export parity, the CLI, scaffolds, and commands without logging
in. Using the installed tarball, it exercises array reduction, reaction
users, binary HTTP, `yuzuha/tooling`, TTL, declarative and cross-scope
transactions, history and reruns, pause and resume, `doctor`, the editor
catalog, and the new moderation, thread, and profile types in an isolated
TS consumer project.

In 0.1.6, the tarball check also covers `yuzuha/music`, queues and controls
with `MockMusicBackend`, pagination, session recovery, music types, and
construction of `FluxerVoice` without loading the optional audio
dependency. Lavalink tests inject fetch and a socket; they start no real
node, logged-in bot, or codec. `mockTrack` creates deterministic tracks,
`MockMusicBackend.emit` delivers protocol events, and `emitLifecycle`
simulates session resumption or loss. The suite covers invalid REST state,
delayed responses, concurrent recovery, and control saturation without
losing end events.

`npm run music:integration` is an additional check that requires JDK 17+
and `@fluxerjs/voice` 3.1.0. It compiles the plugin, starts a temporary
Lavalink 4.2.2 instance, and plays a synthetic WAV through the SDK's actual
decoder. It checks audio, pause and zero volume, seeking and filters, queue
advancement, server restart, headers, limits, and shutdown. Only publishing
to LiveKit is simulated; no bot logs in. `YUZUHA_LAVALINK_JAR` lets you reuse
an official JAR you've already downloaded; SHA-256 is always verified. This
command is not part of `npm run check`, which still needs no server or
native codecs.

In 0.1.4, the consumer also covers events in scripts, cron, streaming and
multipart, state maintenance, new public types, and lint, catalog, and
scenario commands. The CLI's JSON scenarios run script commands on
`MockTransport` and `MemoryStore`, with HTTP and the scheduler disabled:

```sh
yuzuha lint commands --json
yuzuha test scenarios.json --json
```

See the [CLI reference](CLI.md) for the versioned format and expectations.
For plugins, export the catalog by explicitly selecting a trusted config.
Afterward, the linter and editor use only the declarative JSON.

`npm run bench` and `npm run bench:performance` measure dispatch and runtime,
memory, and concurrency separately from the acceptance tests; see
[Benchmarks](BENCHMARKS.md). To package the extension locally, run
`npm run package:editor`; see [Editor and local diagnostics](EDITOR.md).

The link check verifies local files. It does not validate external pages or
the meaning of the content. The architecture check does not replace
behavioral tests.

## Fixture for native commands

`createTestBot`, from `yuzuha/testing`, creates a bot without logging in,
with `MockTransport`, an isolated `MemoryStore`, mocked resources, and HTTP
disabled by default. The scheduler runs only on request, without polling.

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { defineCommand } from 'yuzuha';
import { createTestBot } from 'yuzuha/testing';

test('cooldown e expiração usam tempo controlado', async t => {
  const fixture = createTestBot({
    now: 1000,
    commands: [defineCommand({
      name: 'token',
      cooldown: '1s',
      async run(ctx) {
        await ctx.data.user.set('token', 'temporário', { ttlMs: 1000 });
        await ctx.reply('Criado.');
      },
    })],
  });
  t.after(() => fixture.destroy());

  assert.equal(await fixture.send('!token'), 'success');
  assert.equal(await fixture.send('!token'), 'guarded');
  fixture.clock.advance(1000);
  assert.equal(await fixture.send('!token'), 'success');
  assert.equal(fixture.messages.at(-1)?.payload.content, 'Criado.');
  assert.deepEqual(fixture.errors, []);
});
```

`send(content, overrides?)` returns a `DispatchResult`. The overrides select
the author, server, channel, or message ID. The `message` option sets fixture
defaults. Use `messages`, `transport.actions`, `errors`, and `results` to
inspect effects. Captured errors are those sent to `onError`. Normal guard
rejections appear in the result and replies without becoming internal
errors.

`clock.now()` returns epoch time in milliseconds. `clock.advance(ms)` only
advances the clock; `await fixture.tick(ms)` also waits for a scheduler pass
and its handlers. Cooldowns, TTL, and the default scheduler use this clock.
Use `ctx.now()` for your own deadline calculations. This clock does not
change global `Date.now`, third-party timers, or HTTP timeouts. A
caller-supplied scheduler manages its own clock.

`resources` accepts partial overrides such as `mockResources`; missing
methods fail explicitly. For audit logs, `mockAuditLogEntry` and
`createMockAuditLogs` in `yuzuha/testing` simulate entries and filtering by
`userID`, `actionType`, `before`, `after`, and `limit`. `transport` accepts
your own `MockTransport`. Caller-supplied stores remain the caller's
responsibility. `destroy()`, `close()`, and `Symbol.asyncDispose` request
shutdown and drain pending work according to the bot's contract. Use
`t.after` or `await using` to ensure cleanup even if an assertion fails.

The JS/TS scaffolds already include `test/hello.test.js` or `.ts` with this
fixture. Run `npm test` in the generated project. The CLI's JSON scenarios
are declarative and cover script commands. The helper tests JS/TS handlers
and scripts through the same dispatch path.

## Your first command test using ports

Save this as `test/ping.test.js` in your bot project:

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { defineCommand, MemoryStore, Yuzuha } from 'yuzuha';
import { MockTransport, mockMessage } from 'yuzuha/testing';

test('ping responde sem conectar', async () => {
  const transport = new MockTransport();
  const bot = new Yuzuha({ transport, store: new MemoryStore() });
  bot.command(defineCommand({
    name: 'ping',
    async run(ctx) { await ctx.reply('Pong!'); },
  }));

  try {
    const outcome = await bot.handle(mockMessage('!ping'));
    assert.equal(outcome, 'success');
    assert.equal(transport.messages[0]?.payload.content, 'Pong!');
  } finally {
    await bot.destroy();
  }
});
```

For function mode, register commands with `script()` from `yuzuha/functions`.
Run `node --test test/*.test.js`. For TS tests, install `tsx` in the consumer
project and run `npx tsx --test test/*.test.ts`.

## Testing moderation and case logging

```js
import assert from 'node:assert/strict';
import test from 'node:test';
import { arg, defineCommand, MemoryStore, Yuzuha } from 'yuzuha';
import { MockTransport, mockMessage } from 'yuzuha/testing';

test('ban cria uma ação e um caso', async () => {
  const store = new MemoryStore();
  const transport = new MockTransport();
  const bot = new Yuzuha({ store, transport });
  bot.command(defineCommand({
    name: 'ban',
    args: { membro: arg.user().required(), motivo: arg.text().rest() },
    async run(ctx) {
      await ctx.mod.ban(ctx.args.get('membro'), { reason: ctx.args.get('motivo') ?? '' });
    },
  }));

  try {
    assert.equal(await bot.handle(mockMessage('!ban <@2> spam')), 'success');
    assert.equal(transport.actions.length, 1);
    assert.equal(transport.actions[0]?.targetID, '2');

    const cases = await store.read(state => state.cases['100']);
    assert.equal(cases?.length, 1);
    assert.equal(cases?.[0]?.reason, 'spam');
  } finally {
    await bot.destroy();
  }
});
```

Default fixtures: author/owner `1`, target `2`, bot `999`, server `100`, and
channel `200`. `mockMessage` generates a different ID on each call. To test
deduplication, reuse the same object or explicitly override `id`.

`transport.setMember(guildID, member)` changes fixture permissions and
hierarchy. `transport.failAction = true` simulates an API failure.
`messages`, `actions`, and `reactions` record observed effects. To simulate a
write failure after the action, provide a test store that accepts `read` and
rejects `update`.

## What to test

- Guard rejections prevent actions from taking effect.
- Skipped branches of `$if` and lazy functions do not call the API.
- User text containing `$...` remains data.
- An API error does not create a case.
- If the action succeeds but the store fails, the result is reported as partial and the action is not repeated.
- An invalid reload preserves the previous command set.
- An invalid transaction leaves the state unchanged.
- Shutdown waits for active commands and does not close an injected store.

Add tests for actual rules, effects, concurrency, or regressions. Avoid
tests that only restate a declaration or mirror the implementation.

## Live validation and limitations

Local tests do not verify authentication, remote authorization, reconnection,
or differences between Fluxer instances. For those, use an authorized test
bot and server, with test targets and a separate store.

The CI matrix is configured for Node 22, 24, and 26. That configuration does
not mean the jobs have completed remotely. See [Local validation](VALIDATION.md)
for observed results.


## Authorization in tests

`createTestBot({ authorization: 'off' })` disables the
`bindAuthorizedResources` wrapper. `ctx.resources` exposes the raw mock
resources without simulating the permission graph. The default `'on'`
keeps real authorization in place; use it when testing guards. This
switch uses `YuzuhaOptions.unsafeDisableResourceAuthorization`, which is
marked for tests only and logged via `onLog` as `authorization.disabled`.
Command guards, `ctx.mod`, and `requirePermission` are unaffected.

`CommandContextLike` (exported by `yuzuha`) is a structural `Pick` of
`CommandContext` (`reply`, `send`, `args`, `members`, `mod`, `resources`,
`cdn`, `tokens`, `command`, `executionID`, `message`, `event`, and so on)
for typing helpers that also accept fixtures.
