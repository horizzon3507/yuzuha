# Public API

The supported exports are `yuzuha` (native), `yuzuha/functions` (function mode),
`yuzuha/sdk`, `yuzuha/testing`, `yuzuha/tooling` (editor helpers),
`yuzuha/metrics` (a dependency-free Prometheus exporter), and
`yuzuha/music` (Lavalink, queues, and optional voice support).
See the TypeScript declarations shipped in `dist/` for the full signatures.
This guide explains the contracts that commands and extensions use.

## Bot

`Yuzuha` and `Bot` are the same class. `bootstrap(config)` creates an instance,
runs `setup`, and prepares to load `commands` when the CLI runs or when you
explicitly call `login()` for the first time.

| Constructor option | Contract |
|---|---|
| `name` | Name of the default data directory; ASCII letters, numbers, `_`, and `-` |
| `prefix` | String, array of strings, or synchronous or asynchronous function that takes an `IncomingMessage` |
| `mentionPrefix` | Boolean (`false` by default); accepts `<@botID>` and `<@!botID>` (with or without a space) as prefixes when `transport.botID` is not empty |
| `allowBots` | Boolean (`false` by default); allows messages from other bots while still ignoring messages from `transport.botID` |
| `owners` | List of bot owner IDs (`bot.isOwner`, `ctx.isOwner`, `ownerOnly`) |
| `devGuilds` | List of development server IDs allowed by `devOnly: true` |
| `gate` | `(message) => boolean \| Promise<boolean>` filter that runs before routing and prefix handling |
| `helpRenderer` | `(context: HelpRenderContext) => string` function that formats `bot.help`, `ctx.help`, and group help |
| `client` | Fluxer.js `Client` instance |
| `clientOptions` | SDK options used when no client is supplied |
| `discovery` | HTTP(S) URL or `{ api, version? }` resolved at `login()` via `Client.fromDiscovery` (without `client` or `clientOptions.instance`) |
| `transport` | `Transport` implementation; defaults to `FluxerTransport` |
| `resources` | `Resources` implementation; defaults to `FluxerResources` backed by the client |
| `store` | `Store` implementation; defaults to `JsonStore` |
| `scheduler` | Custom `Scheduler`, or `false` to disable it; defaults to a scheduler backed by the same store |
| `lock` | Synchronous or asynchronous `Lock` implementation (`LockLease`) for coordinating scheduler claims |
| `http` | Custom `HttpService`, or `false` to disable it; secure by default |
| `music` | Injected `MusicManager` exposed as `ctx.music`; the bot shuts down its players |
| `voice` | Injected `NativeVoice` exposed as `ctx.voice`; the bot closes its connections |
| `limits` | Subset of `calls`, `depth`, `output`, `timeoutMs` |
| `now` | Function returning epoch time in ms for cooldowns, data, and the scheduler; defaults to `Date.now` |
| `emoji` | Name → emoji map exposed through `bot.emoji`/`ctx.emoji` as a live reference |
| `messages` | A direct `Partial<MessageCatalog>` or `{ defaultLocale?, locales? }` to override user-facing messages |
| `locale` | Language identifier or synchronous or asynchronous `(ctx) => string \| Promise<string>` function, resolved before dispatch |
| `memberCache` | `false` (default) or `{ ttlMs, max?, now? }` for LRU+TTL caching in `FluxerTransport` with gateway invalidation |
| `cacheSweepers` | `false` or `{ messages?, members?, users? }` (`intervalMs` 100–86400000 ms) for periodic cleanup of client caches |
| `rateLimits` | Capacity and window options for the default `MemoryRateLimiter` (`maxCooldowns`, `onCooldownCapacity`, `maxDedupe`, `dedupeWindowMs`) |
| `rateLimiter` | Synchronous or asynchronous `RateLimiter` implementation for distributed cooldowns and deduplication |
| `sharding` | `boolean` or `{ leaderShardID?, schedulerMode?: 'leader' \| 'all' \| 'disabled', ids?, count?, shardUtil? }` to expose `bot.shard`/`ctx.shard` and coordinate the scheduler across shards |
| `config` | Nested object with bot behavior options (`owners`, `prefix`, caches, concurrency, and hooks); top-level fields take precedence. Nested `commands`/`setup` are used by `bootstrap()` and the CLI, not by `new Yuzuha()` |
| `variables` | `false` or `{ sweepIntervalMs?, sweepBatch? }` for periodic cleanup of expired variables after `login()` |
| `context(ctx)` | Synchronous or asynchronous factory called before `ctx.prepare()`, checks, middleware, and events with context to populate `ctx.locals` |
| `onError(error, ctx?, info)` | Observes internal and operational failures with frozen `ErrorReportInfo` metadata |
| `onCommand(ctx, outcome)` | Observes the outcomes of matched commands |
| `onLog(record)` | Optional structured events; message content and secrets are not included automatically |
| `logger` | Pino-compatible `YuzuhaLogger` (`createConsoleLogger`), or `false` to silence fallback logging |
| `gatewayLogs` | `boolean` or `{ debug?: boolean }` (`GatewayLogOptions`) to forward gateway and shard events to `onLog`/`logger` |
| `metrics` | Optional `MetricsSink` port (such as `createPrometheusMetrics()` from `yuzuha/metrics`) |

`onCommand` receives `success`, `guarded`, or `error` after dispatch. For ignored
messages, `handle` returns `ignored` without calling this hook.
Middleware can end the chain without running the command body. If it does not
throw, the outcome is still `success`.

| Method | Result and usage |
|---|---|
| `Yuzuha.fromDiscovery(origin, options?, connectOptions?)` | Resolves endpoints via `Client.fromDiscovery` and returns an instance ready for `login()` |
| `command(command)` | Registers a validated command and returns the bot |
| `argumentType(name, definition)` | Registers a `CustomArgumentType<T>` for `arg.custom<T>(name)` and returns the bot |
| `isOwner(userID)` | Returns `true` if `userID` is listed in `options.owners` |
| `useEngine(engine)` | Installs the function mode engine (`functions()` from `yuzuha/functions`) |
| `engine` | The installed function mode engine, if present |
| `shard` | `BotShard` with `id`, `ids`, `count`, `isLeader`, `shardIdForGuild`, `broadcastEval`, `fetchClientValues`, and `respawn`, when configured or attached |
| `use(middleware)` | Adds middleware and returns the bot |
| `provide(key, value)` | Registers a typed service under a `ServiceKey<T>` (`SERVICE_DUPLICATE` if already registered) and returns the bot |
| `hasService(key)` | Reports whether a value is registered for the `ServiceKey` |
| `get(key)`, `resolve(key)` | Reads a typed service (`SERVICE_MISSING` if absent in `get`; `undefined` in `resolve`) |
| `plugin(plugin)` | Installs functions, commands, events, middleware, and `setup`; returns `this` or `Promise<this>` for `AsyncYuzuhaPlugin` |
| `unplugin(name)` | Uninstalls a plugin after `teardown`, removing its registered artifacts (`PLUGIN_NOT_FOUND` / `PLUGIN_DEPENDENCY`) |
| `on(event, listener)`, `once(event, listener)` | Registers a typed SDK callback with error and shutdown tracking |
| `off(event, listener)` | Removes the callback's subscriptions |
| `event(defineEvent(...))` | Registers an event definition |
| `load(directory, replace = true)` | Validates the directory and replaces all commands; `false` adds to the existing set |
| `reload(directory)` | Replaces only the commands from that directory |
| `listCommands()` | Snapshot of command definitions without duplicate aliases |
| `help(path?, prefix?)` | Visible command catalog or detailed help for a command or subcommand |
| `handle(message)` | Dispatches a message manually; returns `Promise<DispatchResult>` |
| `health()` | Immutable `HealthReport` snapshot (`'starting' \| 'ok' \| 'closed'`) |
| `sweepVariables()` | Runs one incremental batch of expired variable cleanup |
| `startCacheSweepers()`, `stopCacheSweepers()` | Starts the periodic sweepers from `cacheSweepers` (returning an idempotent cleanup function) or stops and drains them |
| `login(token?)` | Uses the argument or `FLUXER_BOT_TOKEN`; only this method connects |
| `destroy()` | Waits for handlers, shuts down the client and any store the bot owns; idempotent |

`client`, `transport`, `store`, `runtime`, and `signal` are accessible. The
`signal` is aborted when shutdown starts. Calling `login` after `destroy`
fails with `BOT_CLOSED`, and new messages are ignored once shutdown begins.
The bot does not close an injected store; the CLI closes the store from its configuration.

Calls to `destroy` from outside a handler wait for shutdown to finish. When a
command, middleware, or hook calls `destroy` itself, it requests shutdown and
gets an immediate acknowledgment so it can return. Shutdown waits for that
return, and any pending login is canceled. Do not assume that all resources
have closed when a handler receives this acknowledgment.

## Multi-bot cluster (`YuzuhaCluster`)

`YuzuhaCluster<TMeta>` supervises multiple `Yuzuha` bots with independent tokens
in the same process using `ClientCluster` (`@fluxerjs/core/cluster`), without
keeping tokens in inspectable memory.

| Option (`YuzuhaClusterOptions<TMeta>`) | Contract |
|---|---|
| `createBot(runtime, meta?)` | Synchronous or asynchronous factory that returns a `Yuzuha` instance built on `runtime.client` (mutually exclusive with `botOptions`) |
| `botOptions` | An `Omit<YuzuhaOptions, 'client' \| 'clientOptions'>` object or a `(runtime, meta?) => ...` function; if `store` and `name` are omitted and `runtime.id` is valid, uses `name: runtime.id` |
| `setup(bot, runtime, meta?)` | Hook that runs before login to register commands, plugins, and events for each runtime |
| `suppressBetaWarning` | Suppresses the `ClientCluster` beta warning in the process; defaults to `true` |

| Method / Property | Contract |
|---|---|
| `add(input)` | Creates and configures the `Yuzuha` instance, connects the runtime (`id`, `token`, `discovery? \| clientOptions? \| client?`, `meta?`, local overrides, and `signal?`), and returns a `YuzuhaClusterEntry<TMeta>` |
| `addAll(inputs)` | Connects multiple runtimes in parallel via `Promise.allSettled` without canceling healthy runtimes if one fails |
| `restart(id, { token, signal?, timeoutMs? })` | Shuts down the existing `Yuzuha` and `Client` and rebuilds the runtime with a new token, retaining non-sensitive setup details (rejects a prebuilt `client` with `CLUSTER_OPTIONS`) |
| `remove(id, { timeoutMs? })` | Cancels a pending login or runs `bot.destroy()` + `cluster.remove(id)`; returns `boolean` |
| `destroy({ timeoutMs? })` | Shuts down all bots and runtimes idempotently and rejects new additions with `CLUSTER_CLOSED` |
| `handleSignals(options?)` | Registers handlers for `SIGINT`/`SIGTERM` (or custom `signals`) to shut down the entire cluster and returns an idempotent cleanup function |
| `size`, `has(id)`, `get(id)`, `values()`, `runtimeValues()` | Inspect and iterate over `YuzuhaClusterEntry<TMeta>` (`id`, `bot`, `client`, `runtime`, `status`, `lastError`, `meta`) |
| `on`, `once`, `off` (`YuzuhaClusterEvents`) | Typed events: `runtimeAdded`, `runtimeReady`, `runtimeRemoved`, and `runtimeError` |

## Commands and arguments

`defineCommand` preserves definitions supplied as arrays and normalizes
`arg.*` object schemas to that format. Schemas infer types for
`ctx.args.get/require`, including when passed directly to `bot.command(...)`.
Validation happens when the command is registered or loaded. See the [native command guide](NATIVE.md).

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'lembrar',
  aliases: ['lembrete'],
  guildOnly: true,
  cooldown: '5s',
  args: [
    { name: 'tempo', type: 'duration', required: true },
    { name: 'texto', type: 'string', rest: true, required: true },
  ],
  async run(ctx) {
    await ctx.reply(
      String(ctx.args.get('tempo')) + ' ms: ' + String(ctx.args.get('texto')),
    );
  },
});
```

This example validates the duration and replies; it does not schedule a reminder.
`duration` returns milliseconds. In `cooldown`, a duration (`string | number`) or
`CooldownOptions` (`{ duration, scope?, uses?, bypass? }`, where `scope` is
`'user' | 'channel' | 'guild' | 'global'`) defines the usage window. Invalid
metadata throws `YuzuhaError` (`COMMAND_METADATA`).

Fields: `name`, `aliases`, `description`, `code` or `run`, `guildOnly`,
`ownerOnly`, `devOnly`, `permissions`, `botPermissions`, `cooldown`, `args`,
`flags`, `subcommands`, `examples`, `checks`, `middleware`, `hidden`, `http`, and `file`.
`hidden` hides a command from help but does not prevent execution. The loader
sets `file` to identify the source in diagnostics.

Groups can consist solely of `subcommands`, without `code`/`run`, and do not
declare positional arguments or flags of their own. Leaf commands inherit
restrictions from their ancestors; see [NATIVE.md](NATIVE.md) for examples and
the full rules. The `commandUsage` and `commandHelp` helpers generate text from
a normalized definition without running its callbacks. To resolve a path in
the command tree, use `bot.help`.

Argument types:

| Type | Value in the `ctx.args` Map |
|---|---|
| `string` or omitted | Text |
| `number` | Finite number |
| `integer` | Safe integer |
| `user` | String ID validated from a mention or ID, without looking up a member |
| `channel` | String channel ID validated from `<#id>` or an ID |
| `role` | String role ID validated from `<@&id>` or an ID |
| `member` | `MemberInfo` resolved in the server via `resources.users.member` (or `transport.member`) |
| `url` | `URL` instance validated against `protocols` (`http:`/`https:` by default), with no credentials, `javascript:`, or `data:` |
| `enum` | Text checked against non-empty `choices` using a case-sensitive comparison |
| `duration` | Positive whole number of milliseconds |
| `boolean` | Boolean parsed from true/false, yes/no, sim/não/nao, or 1/0 |
| `custom` (`customType`) | Value parsed by `CustomArgumentType.parse(raw, ctx)` registered with `bot.argumentType` |

`required` requires a value; `choices` compares the text representation;
`rest` joins the remaining tokens and is allowed only on the last argument.
`defaultValue`, `min`, `max`, and `validators` are also available in array form.
Checks run after preparation and before global and local middleware.
Returning `false` or a string blocks execution. See [NATIVE.md](NATIVE.md).
Names and aliases are unique and case-insensitive.

## Context

| Member | Contract |
|---|---|
| `message` | Normalized message; `raw` may hold the original object |
| `authorID`, `guildID` | Author and server IDs; the server ID is empty in a DM |
| `command`, `input`, `tokens` | Command definition, argument text, and tokens |
| `args` | Map-compatible ArgumentBag; get/require types are inferred from schemas |
| `flags` | Declared flags converted to their types; get/require types are inferred from schemas |
| `now()` | Epoch time in ms from the configured clock; use it to calculate deadlines |
| `locals` | Per-execution object (`YuzuhaLocals`), extensible via `declare module 'yuzuha'` |
| `vars` | Map local to this execution |
| `reply(stringOuPayload)` | Returns the reply ID |
| `send`, `edit`, `delete`, `react` | Transport helpers that default to the current channel or message |
| `expire(messageID, ttlMs, channelID?)` | Schedules deletion of an existing message using the bot's timer |
| `purge(count, { of? })` | Deletes the most recent messages in the channel (1–1000; `of` filters by author), excluding the command message from the count; returns `{ deleted, via }` |
| `emoji` | Name → emoji map from `YuzuhaOptions.emoji`, shared with `bot.emoji` |
| `locale`, `t(key, ...args)` | Resolved language (`'pt-BR'` by default) and typed translator for the active catalog |
| `client`, `nativeMessage` | Actual client and optional original SDK message |
| `shard` | `BotShard` mirrored from `bot.shard` when sharding is active |
| `mod` | ban/kick/timeout/unban/move/mute/deafen with case recording by default |
| `resources` | Native contracts for users, roles, channels, messages, collectors, webhooks, emojis, threads, and invites |
| `scheduler` | Persistent scheduler; throws `NATIVE_UNAVAILABLE` if disabled |
| `http` | Secure HTTP client; throws `NATIVE_UNAVAILABLE` if disabled |
| `data.guild/user/global` | Atomic get/set/delete/update/expire/ttl operations by scope |
| `data.userFor(id)` | Another user's data; requires a server context |
| `data.transaction(callback)` | Synchronous transaction across keys and scopes, with rollback |
| `members` | search and setNickname with shared authorization |
| `assert(condition, message)` | Throws GuardError when the condition is false |
| `signal` | Cooperative shutdown AbortSignal |
| `executionID` | Correlation ID shared with the claim for scheduled runs |
| `requireGuild()` | Returns the server ID or throws `GuardError` |
| `isOwner()` | Returns `true` if `authorID` is listed in `options.owners` |
| `requirePermission(name, bot?, message?)` | Checks the author or bot's server permission |
| `cooldown(durationOrOptions, message?)` | Claims a cooldown (`string \| number \| CooldownOptions`; returns `void \| Promise<void>`) |
| `moderate(action, target, reason, options?)` | Performs moderation; returns the case if `record` is enabled |
| `case(id)` | Looks up a server case, or returns `undefined` |
| `variable(scope, name, fallback?)` | Reads a JSON value |
| `setVariable(scope, name, value, options?)` | Persists a JSON value with an optional TTL |
| `deleteVariable(scope, name)` | Removes a persisted value |
| `lastCase` | Most recent case successfully created during this execution |
| `get(key)`, `resolve(key)` | Reads a typed service registered on the bot (`SERVICE_MISSING` or `undefined`); inherited by `EventContext` |
| `store`, `transport`, `help()` | Shared contracts and help |

`moderate` accepts `ban`, `kick`, `timeout`, `unban`, `move`, `mute`, and `deafen`,
with options `record`, `duration` in ms, `deleteMessageDays` from 0 to 7,
`channelID` for moves, and a Boolean `enabled` for mute/deafen. All actions
require a reason. The moderation layer still checks permissions and role
hierarchy even if the command has no declarative guards.

Variable scopes: `global`, `guild`, and `user`. User scope applies to that
author across the store; it is not automatically scoped to a server-user pair.

## Resources, scheduler, and HTTP

`Resources` groups contracts by area. The bot creates the Fluxer implementation;
for tests, `mockResources` mocks only the areas you need.

```ts
import type { Resources } from 'yuzuha';

async function exemplo(resources: Resources, guildID: string) {
  const membros = await resources.users.members(guildID, 10);
  const canais = await resources.channels.list(guildID);
  const emojis = await resources.expressions.emojis(guildID);
  return { membros, canais, emojis };
}
```

Return values are serializable objects, not SDK classes. See `src/ports/resources/`
and the shipped declarations for resource areas and signatures, and
[FUNCTIONS.md](functions/FUNCTIONS.md) for usage in scripts.

Custom `MessagesResources` implementations must provide `pinnedPage` and
`reactionUsersPage`; `ThreadsResources` includes `member`. Return values retain
the pagination and membership metadata defined by these ports. For fixtures,
`mockResources` still accepts partial overrides, so tests need not implement
areas they do not use.

| Class | Contract |
|---|---|
| `FluxerResources` | Implementation backed by `Client`, created by the bot |
| `Scheduler` | `add`, `cancel`, `list`, `edit`, `pause`, `resume`, `history`, `failed`, `retry`, `tick`, `recover`, `start`, `stop`, `drain` |
| `HttpService` | `request({ method, url, body?, headers?, signal? })` returns a text body; `requestBytes` returns `HttpResponse<Uint8Array>`. Both include `status`, `ok`, `headers`, and `body`; `withSignal` creates a cancellable view |

`ScheduleInput` requires `guildID`, `channelID`, `authorID`, `command`, and `due`;
`input` and `interval` round out the task definition. `HttpOptions` accepts
`timeoutMs`, `maxBytes`, `maxRequestBytes`, `allowedHosts`, `allowPrivate`, `fetch`,
and `signal`. HTTP and collectors obtained through `ctx` automatically receive
the shutdown signal. `SchedulerOptions` configures `leaseMs`, `heartbeatMs`,
`pollMs` (1–3600000 ms, default 30000 ms), `timers`, retention, and hooks. See
[STORAGE.md](STORAGE.md) and [SCHEDULER.md](SCHEDULER.md) for history, recovery,
and reruns. `mockResources` is available from `yuzuha/testing` and throws
`NATIVE_UNAVAILABLE` for missing areas or methods. It accepts partial
per-method overrides typed by `MockResourceOverrides`.

### Contracts added in 0.1.4

- `bot.scriptEvent(ScriptEventDefinition)` and `plugin.scriptEvents` register
  all safe SDK events (except `debug` and `webauthnCredentialsUpdate`).
  `EventContext` extends the context with an immutable `event`;
  `ScriptEventData`, `ScriptEventName`, and `EventContextOptions` are public.
  Missing fields are `null`; message access depends on the actual payload.
  See [EVENTS.md](EVENTS.md).
- `Scheduler.addCron(CronScheduleInput)` accepts an expression, a time zone,
  and a policy for late runs. `parseCron`, `nextCron`, and `assertTimezone` are
  also exported. `SchedulerOptions.concurrency` limits workers per instance;
  `RetryPolicy.retryJitter` adds variation to backoff.
  See [SCHEDULER.md](SCHEDULER.md).
- `HttpService.stream(HttpRequest)` returns `HttpStreamResponse`;
  `multipart` takes `HttpMultipartPart[]`. `withPolicy(HttpPolicy)` further
  restricts the parent's limits and hosts; commands and events accept `http`.
  See [HTTP.md](HTTP.md).
- `new StateMaintenance(store)` exposes `stats`, `cleanupExpired`, `backup`, and
  `restore`. `StateBackup` is versioned separately, and `RestoreOptions` requires
  a conflict policy; the default is a dry run. Option and report types are
  exported from the package root. `GuildSettings` and `guildPrefix` provide
  typed per-server JSON settings with LRU+TTL caching and dynamic prefixes.
  See [STORAGE.md](STORAGE.md).
- `messages.preload` and `expressions.createEmojisBulk` use bounded batches;
  `EmojiCreateInput` and `EmojiBulkResult` are public. Context resources use
  shared authorization checks for roles, channels, and webhooks.
  See [PARITY.md](PARITY.md) and the [migration guide](VERSIONING.md).

## Script functions and plugins

A `FunctionDefinition` declares `name`, `aliases?`, `category`, `description`,
`usage`, `minArgs`, `maxArgs`, and `execute(call)`.

```ts
import type { YuzuhaPlugin } from 'yuzuha';

export const saudacoes: YuzuhaPlugin = {
  name: 'saudacoes',
  functions: [{
    name: 'saudar',
    category: 'personalizado',
    description: 'Monta uma saudação.',
    usage: '$saudar[nome]',
    minArgs: 1,
    maxArgs: 1,
    async execute(call) {
      return 'Olá, ' + await call.text(0) + '!';
    },
  }],
};
```

Install with `bot.plugin(saudacoes)` before loading a script that uses
`$saudar`. Functions receive arguments that are evaluated lazily and memoized
per call: `arg(i)` preserves the type, `text(i)` converts it to text, and
`all()` evaluates arguments in order. `count` gives the arity and `ctx` gives
access to the context. `wait(promise)` waits for an external operation without
using up `limits.timeoutMs`. The deadline uses a monotonic clock; overlapping or
nested waits subtract shared time only once. Callbacks that run while a wait is
pending are still subject to deadline checks.
`fresh(i)` reevaluates the argument for iteration functions; it does not compile
text returned by that argument. `checkOutput(value)` checks intermediate output
and throws `OUTPUT_LIMIT` when needed, even inside `$try`.

Plugins can provide `commands`, `events` (with `defineEvent`),
`scriptEvents`, `middleware`, and `dependsOn` (`readonly string[]`) arrays,
plus synchronous or asynchronous `setup(bot)` / `teardown(bot)` hooks.
`createServiceKey<T>(description)` creates typed keys (`ServiceKey<T>`)
for `bot.provide`/`get`/`resolve` and `ctx.get`/`resolve`. A plugin's scripts
can use functions declared by that plugin. Plugin, function, and command names
must not collide in their respective registries. Registration validates the batch
and `dependsOn` first and rolls back atomically if `setup` fails.
`bot.unplugin(name)` removes artifacts owned by the plugin. During `bot.destroy()`,
`teardown` hooks run in reverse order (`LIFO`). The engine provides
`bot.engine.registerAll(functions)`, `unregisterAll?(names)`, and the `ScriptEngine` port.

`Runtime`, `registerBuiltins`, `parse`, and `script` come from `yuzuha/functions`,
not the package root. `Runtime` exposes `compile(source, file?)`,
`execute(program, ctx)`, and `functions()`. A new runtime is empty;
`registerBuiltins(new Runtime())` installs the built-in functions. `parse`
produces an AST without checking whether functions exist. Use `compile` for
an executable script. `script()` is a typed identity helper that makes it
explicit that a command uses `code`.

## Transport and store

`Transport` defines `botID`, `ping`, `reply`, `send`, `edit`, `delete`,
`react`, `member`, and `moderate`. The adapter returns normalized members
with IDs, permissions, and hierarchy information. For attachments, collectors,
and SDK-specific APIs, use the original SDK through `bot.client`.

`Store` defines `read(reader)`, `update(writer)`, and `close?()`. The optional
`readVariable(key, now)` method takes a clock function, evaluates it within
the serialized read, and reads a single value in isolation. It returns
`undefined` for missing or expired values. The memory and JSON stores implement
this capability; custom stores and SQLite still use `read`. `update` takes a
synchronous callback. Persisted values are JSON, and the current schema is
`2`, with `variables`, `cases`, `schedules`, and the optional
`variableExpirations`/`scheduleHistory` fields. Schema `1` state is migrated on
read. See [STORAGE.md](STORAGE.md) before creating an adapter.

## Music and voice

`yuzuha/music` exports `LavalinkNode`, `MusicManager`, `MusicPlayer`, `TrackQueue`,
`FluxerVoice`, and `FluxerLavalinkBridge`, along with protocol and port types.
See [MUSIC.md](MUSIC.md) for methods, limits, the optional voice dependency, and
audio plugin installation. The function mode catalog has 459 functions.

## Servers and decimals

`await ctx.guildFeatures()` returns a copy of the current server's features.
Custom resources must provide `GuildInfo.features`. If it is missing, the
method throws `NATIVE_UNAVAILABLE` rather than assuming an empty list.

`await ctx.leaveGuild()` asks the bot to leave via the SDK. It requires a
server context and an author identified as owner; a bot that owns the server
cannot leave. The operation is optional in `UsersResources.leaveGuild`.
Transport errors propagate without automatic retries. Direct resource access
remains a trusted native operation; prefer the context helper that checks authorization.

`decimal(a, operador, b, casas?)`, `decimalCompare(a, b)`, and
`decimalRound(value, places)`, exported by `yuzuha`, operate on decimal strings
of up to 1000 digits. They do not accept exponent notation. They return normalized
text, except for the comparison, which returns -1, 0, or 1.
See [data operations](functions/LANGUAGE-EXTENSIONS.md).

## Errors

| Class/code | Meaning |
|---|---|
| `YuzuhaError` | Base error with a typed `code` (`YuzuhaErrorCode \| (string & {})`) for diagnostics (includes `PLUGIN_DEPENDENCY`, `PLUGIN_NOT_FOUND`, `SERVICE_DUPLICATE`, `SERVICE_KEY`, `SERVICE_MISSING`) |
| `TransportError` | `YuzuhaError` subclass for transport failures (`ROLES_UNAVAILABLE`, `CHANNEL_GUILD`, `VOICE_CHANNEL`, `MODERATION_ACTION`, `NOT_FOUND`, `API_ERROR`) |
| `StoreError` | `YuzuhaError` subclass for persistence failures (`STORE_NAME`, `STORE_CLOSED`, `STORE_ASYNC`, `STORE_CORRUPT`, `STORE_INVALID`, `STORE_READONLY`) |
| `ConfigError` | `YuzuhaError` subclass for configuration, invalid options, and missing tokens (`CONFIG_MISSING`, `CONFIG_INVALID`, `CLUSTER_OPTIONS`, `MEMBER_CACHE_OPTIONS`, `CACHE_SWEEPER_OPTIONS`, `DISCOVERY_OPTIONS`, `MESSAGES_OPTIONS`, `RATE_LIMIT_OPTIONS`, `LOCK_OPTIONS`, `SHARDING_OPTIONS`, `SHARDING_UNAVAILABLE`, `PREFIX`, `EMOJI_OPTIONS`, `ENGINE_INVALID`, `VARIABLE_SWEEP_OPTIONS`, `OPTIONS`, `TOKEN_MISSING`) |
| `CLUSTER_CLOSED` | Operation (`add`, `addAll`, `restart`, or `handleSignals`) called after `cluster.destroy()` |
| `SHARDING_UNAVAILABLE` | Operation requires an installed `@fluxerjs/sharding` package or a process supervised by `ShardingManager` |
| `ScriptError` | Error with source, offset, file, line, column, and `format()` |
| `GuardError` / `GUARD` | A usage requirement was not met; the message is suitable for the user |
| `PartialModerationError` / `MODERATION_PARTIAL` | The API confirmed the action, but the case was not saved |
| `StopExecution` | Internal control flow for stopping scripts |
| `EXECUTION_LIMIT` / `OUTPUT_LIMIT` | Script budget exceeded |
| `EXECUTION_ABORTED` | Cooperative cancellation; not caught by `$try` |
| `NATIVE_UNAVAILABLE` | Client, resource, scheduler, or HTTP service was not supplied |
| `HTTP_*` | Error involving the URL, host, DNS, network, timeout, redirect, body, or JSON |
| `SCHEDULE` / `SCHEDULE_*` | Invalid schedule input |

`YUZUHA_ERROR_CODES` exports the sorted, read-only list of all codes known to
the framework, and `YuzuhaErrorCode` represents their union. Use
`isYuzuhaError(error, ...codes)` to check for `YuzuhaError` instances and narrow
`error.code` while staying compatible with custom codes:

```ts
import { ConfigError, StoreError, isYuzuhaError } from 'yuzuha';

if (error instanceof StoreError && isYuzuhaError(error, 'STORE_CORRUPT', 'STORE_INVALID')) {
  console.error(error.code, error.cause);
}
if (error instanceof ConfigError) {
  console.error(error.code, error.message);
}
```

In an error handler, inspect `cause` for the original cause.
Do not automatically retry a moderation action after a partial failure.
See [STORAGE.md](STORAGE.md) for more details and deadline limitations.

## Queries, streams, and images

`ctx.data.guild.query({ prefix, after, limit })` and its user/global equivalents
return a `VariablePage` with copies of the entries, TTL, and a name-based cursor.
`Store.queryVariables` is optional; see [STORAGE.md](STORAGE.md) for SQLite indexing costs.

`ctx.sendStream(source, { name, content?, description?, maxBytes?, timeoutMs? }, channelID?)`
accepts a byte ReadableStream, limits how much it reads, and buffers it before
uploading. It returns the message ID; it does not continuously stream multipart
data over the network. See [IMAGES.md](IMAGES.md) for limits and the optional
`yuzuha/images` module. To compose cards, see [CANVAS.md](CANVAS.md) and the
optional subpaths `yuzuha/canvas` (in-process napi API) and `yuzuha/canvas/card`
(isolated builder).

`yuzuha/images` exports `transformImage`, `ImageTransform`, `ImageOptions`, and
`ImageResult`. The package root does not import Sharp. No image functions are
implicitly registered in function mode.


## Resolvers and reasons

`cleanReason(text, { maxLength? })` removes mentions and truncates the text
(512 by default). `cdn`/`ctx.cdn` builds CDN URLs (`avatar`, `banner`,
`guildIcon`, `memberBanner`, `emoji`, `sticker`, `asset(url, { size,
format })`); `users.bannerURL(userID, guildID?)` resolves the banner from
the profile. Set the base URL with `YuzuhaOptions.cdn.mediaBase`.
`ctx.members.resolve`/`resolveUser`/`resolveBan` resolve free-form text to
targets with `status` `found`/`ambiguous`/`missing`.
`resolveUser('', { default: 'author' })` resolves the context author, including
in DMs. See [NATIVE.md](NATIVE.md) for the result shape.
