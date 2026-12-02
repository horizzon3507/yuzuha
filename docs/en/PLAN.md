# Yuzuha implementation plan

## Goals and developer experience

Build on Fluxer.js: keep the original SDK and gateway while adding the tools
bots need — commands, typed arguments, guards, state, moderation, resources,
scheduling, HTTP, and offline testing. Function mode is an optional adapter,
not the project's identity. The library is written from scratch in TypeScript
and ships ESM and type declarations. Node >=22.13.

Core acceptance example (JS/TS):

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ban',
  args: { membro: arg.user().required(), motivo: arg.text().rest() },
  async run(ctx) {
    const caso = await ctx.mod.ban(ctx.args.get('membro'), {
      reason: ctx.args.get('motivo') ?? '',
    });
    await ctx.reply(`Membro banido. Caso #${caso.id}.`);
  },
});
```

The same use case in function mode, available in `yuzuha/functions`:

```text
$modBan[$mentioned[1];$messageSlice[1]]
$reply[Membro banido. Caso #$caseID.]
```

Both forms share guards, permissions, moderation, persistence, and resources.
The script runtime is registered only when you use function mode.

## Architecture and decisions

1. SDK: pin `@fluxerjs/core` to 3.4.0, re-export it through `yuzuha/sdk`, and expose
   `bot.client`. Do not reimplement the gateway, REST, cache, or voice. SDK updates
   require a review of the coverage matrix and adapter tests.
2. Entry points: `yuzuha` is the native entry point; `yuzuha/functions` contains
   the parser, AST, evaluator, `Runtime`, `registerBuiltins`, and `script()`.
   `yuzuha/sdk`, `yuzuha/testing`, and the editor helpers in `yuzuha/tooling` round out the public API.
3. Enabling function mode: commands with `code` and script events require an
   explicit engine — `engine: functions()` in the options or `bot.useEngine(engine)`.
   The CLI injects `functions()` automatically. 100% native bots do not load the runtime.
4. Transport: a small, typed, replaceable interface, with a real Fluxer adapter
   and an in-memory adapter for testing without a token. Message objects retain
   the data the context uses; access to the original object is explicit.
5. Language: a recursive parser for text and `$nome[argumentos]`; `;` separates
   arguments and `\` escapes delimiters. The AST tracks offsets, lines, and columns.
   Calls are evaluated left to right. User data is never reinterpreted as code.
6. Execution: an extensible function registry, lazy evaluation for guards and
   conditionals, typed values when an expression occupies the whole argument,
   local variables, call/depth/output budgets, and a cooperative deadline.
   No eval, Function, or arbitrary JS access within the language. JS plugins are
   trusted code; cooperative limits do not provide process sandboxing.
7. Framework: prefixes, aliases, optional declarative arguments, middleware,
   cooldowns, permissions, hooks, and JS/TS command loading. A new command set
   replaces the old one only after all files load and pass validation.
8. Moderation: checks shared between JS/TS and scripts, effective permissions,
   author and bot hierarchy, owner/bot/author protection, and per-server cases.
   If recording fails after the action, a specific partial failure error is
   raised; the action is not repeated.
9. State: in-memory storage, JSON with atomic replacement, and SQLite with WAL
   and transactions for concurrent processes; case numbering and scoped variables.
   Files are kept outside the cwd by default via XDG. A read failure does not erase data.
10. CLI: JS/TS scaffolds with `init`, execution/reload with `run`/`dev`,
    diagnostics with `check`/`doctor`, text-based `lint`, function catalogs, offline
    scenarios, and data maintenance. No validation tool logs in to Fluxer.
    New projects export `bootstrap()` from `src/index`; the CLI also accepts flat
    `yuzuha.config` configs for compatibility. `bootstrap()` does not load function
    mode on its own; the CLI injects `functions()` if the instance does not already
    have an engine, preserving decision 3.

## Deliverables and dependencies

Version 0.9.0 moves the SDK to 3.4.0 and extends the safe parity contract to ten
packages, including `@fluxerjs/sharding-redis`: 957/957 safe items covered, zero
pending, and 471 canonical functions. It adds crossposting, announcement
channels, discovery, experiments, badges, attachment renewal, post data,
redacted health/signaling/operator pass events, and new normalized entity
fields, as well as bootstrap with nested config, sharding with `src/index`,
and a static website. The SQLite schema remains at 3.

Version 0.8.0 completes the safe function parity contract for nine SDK packages:
934/934 safe items covered, zero pending, and 459 canonical functions. It adds
pure operations, authorized administrative resources, entities, redacted events,
and voice/music controls, as well as optimizations to tokenization, script
execution, and targeted SQLite writes. The SDK remains pinned to 3.3.0, and the
SQLite schema remains at 3.

Version 0.7.0 expands native SDK coverage, sharding, clusters, and continuous
operation on Fluxer.js 3.3.0. It exposes native shard context (`bot.shard`,
`ctx.shard`, `shardIdForGuild`, and default leader-only scheduler/sweep
coordination), multiprocess supervision via `yuzuha run --shards <auto|N>
[--shards-per-process <N>]` over `@fluxerjs/sharding`, and in-process multi-bot
supervision via `YuzuhaCluster` (`ClientCluster`). It generalizes `bot.contextEvent`,
`defineContextEvent`, and `plugin.contextEvents` to any `ClientEventName` via
`adaptClientEvent` and forwards gateway/shard events to `onLog`/`logger` with
`gatewayLogs`. It adds `gateway.fetchMembers`, which can await chunks with
`nonce`/`AbortSignal`; reactive voice state tracking (`VoiceStateTracker` through
`bot.voiceStates`/`ctx.voiceStates`); `users.auditLogs` with query filters,
normalized `changes`/`options`, a `ViewAuditLog` guard, and test mocks; rich
webhooks (embeds, attachments, `allowedMentions`, `threadID`, `avatar`,
`channelID` with dual authorization, and `fetchMessage`); synchronous `filter`
predicates and complete `IncomingMessage` metadata across all collectors; rich
presence (`PresenceInput`, `bot.setPresence`, `bot.rotatePresence`); and
declarative support for `cacheSweepers`, `discovery` (`Yuzuha.fromDiscovery` and
resolution in `login()`), and `client` inspection in `yuzuha doctor`.

Version 0.6.0 improves the native developer experience, internationalization,
plugins, and operational observability. It introduces `MessageCatalog`,
`DEFAULT_MESSAGES`, and synchronous/asynchronous locale resolution (`messages`,
`locale`, `ctx.locale`, `ctx.t`) for arguments, help, guards, and moderation.
It adds registrable argument types (`bot.argumentType`, `arg.custom<T>`,
`parseArgumentsAsync`, `parseFlagsAsync`), richer native builders (`arg.channel`,
`arg.role`, `arg.member`, `arg.url`, `arg.enum`), and typed per-execution local
state (`YuzuhaLocals`, `ctx.locals`, `options.context`). It extends cooldowns with
scopes (`user`, `channel`, `guild`, `global`), multiple uses (`uses`), and `bypass`,
and adds `owners`, `devGuilds`, `ownerOnly`, `devOnly`, `gate`, `helpRenderer`,
`allowBots`, and `mentionPrefix`. It provides a typed DI container
(`createServiceKey`, `bot.provide`/`get`/`resolve`) and a complete plugin lifecycle
(`dependsOn`, `setup`, `teardown`, atomic rollback, and `bot.unplugin`). It rounds
out production support with `MetricsSink`, a zero-dependency Prometheus exporter
in `yuzuha/metrics`, `bot.health()`, `startHealthServer` (`--health-port` /
`--health-host` in the CLI), and `GuildSettings` with an in-memory cache and `guildPrefix`.

Version 0.5.0 redesigns the persistence layer and introduces distributed ports.
`MemoryStore` uses copy-on-write structural snapshots and incremental validation
limited to modified slices and keys. `JsonStore` accepts `JsonStoreOptions`
(`flushMs`, `pretty`, `onError`, `timers`) with compact JSON output by default,
coalesces concurrent writes, and provides `flush()` / `close()` methods.
`SQLiteStore` moves to schema 3, normalized into tables
(`yuzuha_meta`, `yuzuha_variables`, `yuzuha_raw_variables`, `yuzuha_cases`,
`yuzuha_schedules`, `yuzuha_schedule_history`), with automatic transactional
migration from schema 2, cached prepared statements, direct SQL implementations
of `readVariable` and `queryVariables`, and atomic claims (`claimDueSchedules` /
`recoverSchedules`) integrated with the `Scheduler` and inspectable in the CLI's
read-only mode. For clusters and Redis, it provides the injectable `RateLimiter`
(`MemoryRateLimiter`) and `Lock` / `LockLease` (`MemoryLock`) ports, plus the
`benchmarks/store-throughput.mjs` benchmark (10k–100k variables).

Version 0.4.0 focuses on dispatch efficiency for large bots, observability, and
typed errors. It deduplicates `FluxerTransport.member` lookups with numeric
snowflake sorting without `BigInt`, adds `MemberMemo` for authorization and
moderation and an optional `MemberCache` invalidated by the gateway, and routes
`edit`/`delete`/`react` directly through REST. It replaces the scheduler's 1s
polling with a timer for the next due time and less frequent recovery checks,
removes expired TTL keys on demand and through incremental sweeps, and adds
per-server concurrency limits (`concurrency`), dynamic prefix caching
(`prefixCache`), configurable eviction in `rateLimits`, collectors with a bounded
ring buffer (`maxBuffer`), gateway prefiltering, and precompiled flag lookup.
For errors and lifecycle, it adds `YUZUHA_ERROR_CODES`, `isYuzuhaError`, typed
subclasses (`ConfigError`, `StoreError`, `TransportError`), `errorReply`, hooks
(`onCooldown`, `onDenied`, `onUnknownCommand`), `ErrorReportInfo` as the third
argument to `onError`, a retry policy with backoff/jitter/`retryOn`, a structured
Pino-compatible `logger`, `currentExecution()` via `AsyncLocalStorage`, and
`destroy({ timeoutMs })` with `handleSignals()` and fatal error handlers in the CLI.

Version 0.3.0 separates function mode from the root entry point and makes canvas
available in-process. `yuzuha/canvas` mirrors `@napi-rs/canvas` with `createCanvas`,
`loadImage` via `HttpService`, and `registerFonts`, while the card builder moves to
`yuzuha/canvas/card` as `createCard`. The script runtime moves to `src/functions/`
behind the `ScriptEngine` port (`src/ports/script-engine.ts`). Bots with `code`
or `scriptEvent` install `engine: functions()` or `bot.useEngine(...)`, and the
CLI injects the engine automatically. `bot.runtime`, `enableFunctions()`, and
`YuzuhaOptions.limits` are removed. The documentation treats JS/TS as the primary
experience and moves the function mode guides to `docs/functions/`.

Version 0.2.0 rounds out embeds with `url`, `timestamp`, `author`, icons, image and
thumbnail alt text, incremental field additions, and `$embedFromObject`.
Messages support up to 10 embeds, `tts`, `stickerIds`, `flags`, and
`allowedMentions`, with authorization checks (`MentionEveryone` and
`SendTtsMessages`). `$fetchMessage` and `$messages` return received embeds in a
normalized format with read-only response fields. The current catalog has 471
functions. See [EMBEDS.md](EMBEDS.md) for details. Generated by
`scripts/parity-matrix.mjs`, the [parity matrix](PARITY-MATRIX.md) records safe
coverage and exclusions. Function mode events and audio controls are integrated
in 0.8.0.

Version 0.1.9 adds `yuzuha/canvas`, an optional peer based on `@napi-rs/canvas` for
cards in JS/TS and function mode. The builder composes text, images, shapes,
gradients, shadows, badges, and progress indicators, and sends attachments
through the context. The backend runs in a child process with limits and
cancellation. The 12 `$canvas*` functions bring the catalog to 322. Sharp and
Canvas share a budget of two processes. The SDK remains at 3.3.0 and the schema
at 2. See [CANVAS.md](CANVAS.md) for details, limits, and validation.

Version 0.1.8 expands search with SDK filters, pagination of pinned messages by
timestamp, pagination of users who reacted, and individual thread member
lookups. The catalog grows to 310 functions while retaining the SDK 3.3.0
exports. The same revision fixes propagation of protected errors in JSON,
validation of state operation results before persistence, expression
authorization, IPv6 address and redirect handling in HTTP, stream reader
lifecycle, the evaluator's monotonic deadline, and cooldown cleanup and
admission. Message deduplication no longer scans cooldowns; cleanup only runs
when entries may have expired or capacity is tight. This release includes all
seven JS/TS CLI templates and documents custom resource adapter requirements in
[VERSIONING.md](VERSIONING.md).

Version 0.1.7 ships the changes prepared in 0.1.6 and adds search by name, alias,
and description via `yuzuha functions --search <termo>`, which can be combined
with existing filters and formats. It adds 18 functions for loop control,
sorting, regex, decimals, and server operations, bringing the catalog to 306.
The SDK and schema are unchanged.

Version 0.1.6 reduces dispatch overhead with a deduplication ring buffer, prefix
reuse, skipped messages that never create an execution context, shared
cancellation, on-demand services and maps, and simple chunk-based tokenization.
Individual registration no longer copies the catalog; loading and reloading
retain transactional registration. The parser, evaluator, targeted memory/JSON
reads, and SQLite statements are optimized, with results checked against 0.1.5.

`yuzuha/music` combines a Lavalink v4 client with bounded queues and per-server
controls. `MusicBackend` separates the player service from the network protocol.
`FluxerVoice` uses the official voice package on demand without reimplementing
the codec, gateway, or LiveKit. `FluxerLavalinkBridge` implements
`MusicAudioOutput`: it consumes WebM/Opus output from the `yuzuha-audio` plugin
provided in `bridges/lavalink/` and publishes it through the official SDK. The
bridge uses the Fluxer voice connection and does not rely on an end event from
the voice SDK. The plugin uses the public Lavalink 4.2.2 API, paced frame
extraction, asynchronous I/O, and an output limit. Local integration tests use
synthetic audio and a real decoder; publishing into a LiveKit room is simulated.
See [MUSIC.md](MUSIC.md) for contracts, lifecycle, capabilities, and limits.
Music is native in this release; the script catalog remains at 288 functions.
Further work adds automatic reconstruction of lost sessions with bounded
concurrency, preservation of resumed sessions, load balancing, limits on pending
controls, queue editing and pagination, and shared searches with independent
cancellation. A stale session cannot commit queue transactions.

Version 0.1.5 adds subcommands and typed flags, help and usage derived from
metadata, and scaffolds with an npm dependency and generated offline tests.
The `createTestBot` helper provides fixtures and a controllable clock for
cooldowns, TTL, and tasks. Group restrictions carry over to child commands,
and reloads remain atomic. The SDK remains at 3.3.0, the schema at 2, and the
catalog at 288 functions.

Version 0.1.4 adds shared authorization for role, channel, and webhook
mutations, function mode events, cron with IANA time zones and bounded
concurrency, streaming/multipart, and per-command HTTP policies. It includes
state maintenance, backups and restoration with a dry run, transaction copy
optimizations, CLI linting/catalogs/scenarios, and 19 new functions for a total
of 288. See [EVENTS.md](EVENTS.md), [SCHEDULER.md](SCHEDULER.md),
[HTTP.md](HTTP.md), and [STORAGE.md](STORAGE.md) for the contracts.

Version 0.1.3 added voice moderation with cases, thread listing, link and
announcement channels, profiles and live counts, TTL and declarative
transactions, task history and heartbeats, integrated cancellation, and
optional logs. The editor includes diagnostics and JSON plugin catalogs.
Benchmarks compare baselines and exercise larger catalogs and payloads as well
as memory measurement series.

Version 0.1.2 added direct messaging, forwarding, search and cursors, member
search and nicknames with shared authorization, thread and server management,
invites and vanity URLs, expression cloning, and binary and multiple
attachments. It also adds editing, pausing, resuming, and configurable retry
in the scheduler; cross-key data transactions; offline CLI diagnostics; a
VS Code extension with generated metadata; and reproducible local benchmarks.
The SDK remains at 3.3.0.

| Phase | Scope | Acceptance criteria |
|---|---|---|
| A | Structure, entry points, SDK dependency, and contracts | SDK installation and types inspected; no parser at the root |
| B | Native command, event, and plugin framework | Dispatch, aliases, guards, errors, and atomic reloads |
| C | Store and moderation services | Persistence, concurrency, and partial failure tested |
| D | Fluxer resources | Users, roles, channels, messages, threads, webhooks, and invites tested with mocks |
| E | Separate function mode | Parser, AST, runtime, 322 functions, and on-demand activation |
| F | Scheduling, HTTP, and limits | Cron/time zones, concurrency, retry, recovery, streaming/multipart, and network policies |
| G | CLI, examples, and documentation | Scaffolds, offline linting/catalogs/scenarios, data maintenance, and native guides |
| H | Integration and packaging | Typecheck, tests, build, tarball, and consumer imports pass |

## CLI bot templates

The generator offers simple, multifunctional, moderation, community, economy,
entertainment, and utility, as listed by `yuzuha templates`. The multifunctional
template includes 24 root commands and subcommands. Polls, rules, suggestions,
notes, and virtual currencies use the state services; moderation uses the
existing authorization and cases. All projects include offline tests, JS/TS,
and optional function mode. The function catalog and SDK are unchanged. See
[BOT-BASES.md](BOT-BASES.md).
