# Changelog

Yuzuha follows [Semantic Versioning](https://semver.org/) and
[Keep a Changelog](https://keepachangelog.com/). The library, re-exported SDK,
and CLI ship in the same npm package.

<details>
<summary>Expand to learn more about versioning.</summary>

The package, CLI, changelog headings and new Git tags use the same SemVer
number without a prefix. Tags before `0.10.0` keep their original names.

Each entry uses `## X.Y.Z · DD/MM/YYYY`, a summary and a list of changes.
The `0.x` series is in initial development. Updating the changelog does not
publish a package or create a tag. See the [versioning policy](VERSIONING.md).

</details>

## 0.10.0 · 01/01/2027

Yuzuha now integrates Fluxer.js 3.5.0 and offers two typed HTTP clients.
Function mode grows from 471 to 513 functions.

- `yuzuha/api` uses the bot client for 183 operations. `yuzuha/api/full` covers
  all 492 API contracts and validates requests and responses by default.
- Scripts gain functions for stages, polls, sounds, invites and webhooks.
  The [HTTP matrix](HTTP-MATRIX.md) maps 173 bot operations to functions.
- **Breaking change.** `$webhooks` and `$createWebhook` no longer return tokens.
  Keep credentials in the native adapter. Review the
  [invite and webhook permissions](FLUXER-API.md) as well.
- Concurrent start calls share initialization. The bot honors shutdown requests
  during startup.
- The member cache discards reads invalidated while in flight.
  Variable queries copy only the requested page.

## 0.9.1 · 18/12/2026

The editor checks files with many scripts faster, and default help responds
faster on bots with many subcommands.

- Fixes false unknown-function warnings when JavaScript or TypeScript strings
  contain `\X24` or `\U0024` instead of the valid escapes `\x24` or `\u0024`.
- Preserves command order, aliases and visibility in help.
- Updates the documentation link to [yuzuha.js.org](https://yuzuha.js.org/).

## 0.9.0 · 02/12/2026

This Yuzuha library update was prepared on 02/12/2026 (0.9.0). It brings
Fluxer.js 3.4.0 with broader parity, optional bootstrap for bot composition,
backward-compatible nested configuration, sharding integration with `src/index`
entry points, a js.org-compatible static website, browsable documentation, and
a switch to the Apache 2.0 license.

**Behavior notes**
- The package and editor extension move from MIT to Apache 2.0. Review
  copyright notices, redistribution terms, and compliance requirements before
  publishing or incorporating this version.
- The pinned SDK moves from 3.3.0 to 3.4.0. The 3.4.0 series uses hosted
  fluxer.com endpoints by default, requires new fields in some API types, and
  validates IDs in manager resolve/fetch operations. Self-hosted instances
  should continue using `discovery`/`clientOptions`.
- When capacity is limited, the SDK's `LimitedCollection` now promotes entries
  it reads or updates under its LRU policy. Review collections and caches that
  relied on insertion order.
- `bootstrap()` and `config: {...}` are additive and backward-compatible:
  flat configs using `defineConfig()` are still accepted. The function mode
  grammar and persisted schema are unchanged.

- **Bootstrap and nested configuration:** `bootstrap()` creates the bot, runs
  `setup`, and prepares commands for the CLI or an explicit login. The CLI
  accepts a bot instance exported from `src/index` as well as `yuzuha.config`
  and groups behavior options under `config` without dropping the flat format.
- **Sharding with bootstrap:** `yuzuha run --shards` discovers `src/index` and
  reuses the prepared instance in each child process, loading commands once
  before attaching `ShardClientUtil` and logging in.
- **Website and static documentation:** a new site in `website/` has no build
  dependencies and is ready for GitHub Pages and `yuzuha.js.org`. It includes
  npm/pnpm/yarn/bun installation instructions, an Adopt button, its own
  navigation, and an artifact published through GitHub Actions.
- **Browsable documentation:** Markdown files in `docs/` now generate pages
  with a sidebar, rewritten links and anchors, a table of contents on each
  page, and integrated changelog and versioning pages.
- **Bilingual website interface and theme:** the landing page and
  documentation have Portuguese and English versions, browser/system language
  detection with a persisted manual choice, in-place PT/EN switching without a
  reload, and a footer theme selector with System, Dark, and Light modes.
- **Fluxer.js 3.4.0 and broader parity:** all pinned packages move to 3.4.0;
  `yuzuha/sdk/sharding-redis` mirrors the new optional peer dependency. Safe
  coverage reaches 957/957 items (100.00%, zero pending) out of 1,874 inventory
  items, with 471 canonical functions.
- **New 3.4.0 operations:** function mode adds crossposting and crosspost
  sources, announcement channel followers, emoji and sticker sources,
  discovery categories and search, experiments, instance badges, attachment URL
  refresh, and post data, with guards and validation.
- **3.4.0 events and entities:** `guildHealthUpdate`, `voiceSignal`, and
  `operatorPassUpdate` are accepted as script events with redacted payloads.
  Authorized normalization now includes `Role.icon`, `VoiceChannel.rtcP2p`,
  and `partial` states for users, servers, and channels.
- **Individual function reference pages:** all 471 function mode functions have
  their own pages, organized into 27 browsable categories and linked directly
  from the generated reference. No backend or external service is required.
- **Apache 2.0 license:** `LICENSE`, package metadata, the VS Code extension,
  the README, documentation, and the website now declare Apache 2.0 with
  copyright held by horyworks.

## 0.8.0 · 19/11/2026

This Yuzuha library update was prepared on 19/11/2026 (0.8.0). It brings safe
SDK parity to function mode, 459 functions, redacted event payloads, voice and
music controls, and lower overhead for dispatch, script execution, and
persistence.

**Behavior notes**
- Parity means every safe operation is available through functions, with
  documented exclusions. Scripts do not gain access to login/destroy/emit, eval,
  internals, iterators, raw transport, Routes, credentials, or sudo. The
  inventory covers nine SDK packages: 934/934 safe items, 100.00%, zero pending.
- Administrative operations for the instance, cache, self, gateway, and
  diagnostics require shared authorization and, where applicable, bot ownership.
  Events normalize and redact payloads; debug and WebAuthn are not script events.
  The SDK stays at 3.3.0 and the persisted SQLiteStore schema stays at 3.

- **Semantic parity contract (#107):** JSONL records explicitly classify each
  item by area as function, equivalent, excluded, or pending, without inferring
  coverage from names. The contract includes an inventory of core/builders/types
  and voice/sharding/rest/ws/collection/util, a safe coverage percentage,
  validation for IDs and functions, a release gate requiring zero pending items,
  and instructions for maintaining the mappings.
- **Persistence and Node 22 tests (#111):** atomic targeted writes for variables
  and cases in SQLite, with validation, rollback, and a fallback for custom
  stores. Benchmarks cover large states and record comparisons. Timer tests for
  JsonStore, heartbeats and leases, and the gateway no longer rely on
  unreferenced timers or real time to keep the process alive.
- **Native and function dispatch (#106):** argument tokenization handles quotes
  and escapes with fewer allocations while preserving apostrophes, whitespace,
  and the existing grammar, with new tests and benchmarks for long inputs.
- **Script runtime (#108):** synchronous scalar results avoid unnecessary async
  handoffs, interpolation reuses validated serialization, canvas state is
  private to each execution, and text is scanned without trimming. Condition
  comparisons retain their fast path, with tests for limits, errors, and
  cancellation and benchmarks for typed workloads.
- **Pure operations (#110):** CDN helpers, invite URLs, constants, flags and
  bitfields, Snowflake, parsing and formatting, errors, helpers for instances
  and caches, and bounded, value-based collection operations. SDK value
  documentation covers these operations without exposing mutable instances,
  JavaScript callbacks, or arbitrary REST access.
- **Context resources (#112):** authorized functions for instances and
  applications, caches, self without sudo secrets, awaitable gateway operations,
  webhook messages, bounded collectors, and shard and cluster snapshots. Also
  includes readiness and gateway diagnostics, data normalization, and
  administrative restrictions.
- **Entities (#114):** broader normalized reads for guilds, users, members,
  channels, messages, threads, invites, roles, and webhooks. Adds discovery,
  ownership transfer, role and channel positions, bulk sticker operations, group
  DMs, read state, pins, and thread settings for the authenticated user, while
  preserving guards, hierarchy, partial contexts, and batch failures. Lifecycle
  and session exclusions remain explicit.
- **Script events (#109):** covers safe ClientEvents, with actor and channel
  context, an immutable redacted payload in `$eventData`, symmetric listener
  removal, and documentation for contexts without a message. Debug and WebAuthn
  credentials remain native-only.
- **Voice and music (#113):** functions for voice states and participants,
  joining and leaving, and authorized playback through optional adapters. Adds
  search, queues, and music controls, six normalized voice events, listener
  cleanup, and context integration without exposing raw audio, sessions, or
  processes.

## 0.7.0 · 17/11/2026

Native sharding in the library and CLI, the `YuzuhaCluster` multi-bot supervisor, context events across the SDK, gateway logs, awaitable member fetching, voice state tracking, authorized and filterable audit logs, rich webhooks, collector filters, presence rotation, cache sweepers, and instance discovery — this Yuzuha library update was prepared on 17/11/2026 (0.7.0).

**Behavior notes**
- `ctx.resources.users.auditLogs(guildID, input?)` now validates the current guild and requires `ViewAuditLog` for both the author and the bot when resource authorization is active (the default). Trusted administrative calls outside a user context should use `bot.resources.users.auditLogs(...)`.
- In multi-shard deployments without a distributed `lock`, the `Scheduler` and periodic variable sweeps run only on the leader shard by default (`schedulerMode: 'leader'`), preventing duplicate executions across processes. `CollectedMessageInfo` now extends `IncomingMessage` with full metadata, and the persisted `SQLiteStore` schema remains at `3` with no data migration.

- **Native sharding, multiprocess CLI, and `YuzuhaCluster`:** new `bot.shard`, `ctx.shard`, `shardIdForGuild`, and `YuzuhaOptions.sharding` (`BotShard` with `id`, `ids`, `count`, `isLeader`, `broadcastEval`, `fetchClientValues`, and `respawn`, automatic attachment of `ShardClientUtil` in child processes, and error codes `SHARDING_OPTIONS` / `SHARDING_UNAVAILABLE`). New `--shards <auto|1..4096>` and `--shards-per-process <1..4096>` flags in `yuzuha run` use `@fluxerjs/sharding`, with automatic pagination of `/users/@me/guilds` and clean forwarding of `SIGINT`/`SIGTERM`. The new `YuzuhaCluster` supervisor (`YuzuhaClusterEvents`, `CLUSTER_OPTIONS`, `CLUSTER_CLOSED`) builds on `ClientCluster` and isolates commands, prefixes, and stores across bots in the same process without retaining tokens in inspectable memory.
- **Context events across the SDK and gateway logs:** `bot.contextEvent`, `defineContextEvent`, and `YuzuhaPlugin.contextEvents` accept any SDK `ClientEventName` normalized by `adaptClientEvent`, preserving argument inference in `run(ctx, ...args)` and `ctx.eventArgs`, `options.context`, DI through `ctx.get`, localization, and removal through `bot.off` / `bot.unplugin`. Channel operations in `CommandContext` use `this.channelID` by default. The new `YuzuhaOptions.gatewayLogs` option (`boolean | GatewayLogOptions`, `GATEWAY_LOG_OPTIONS`) forwards `gateway.ready`, `gateway.resumed`, `gateway.shard_*`, `gateway.sharding_required`, `sdk.warn`, and `sdk.debug` (when `debug: true`) to `onLog` and `logger`, with symmetric listener cleanup.
- **Gateway member fetching, voice states, and filtered audit logs:** the new `resources.gateway.fetchMembers` combines multiple `guildMembersChunk` events correlated by a unique `nonce`, with support for `query`, `limit`, `userIDs`, `presences`, `timeoutMs` (`GATEWAY_TIMEOUT`), and an `AbortSignal` automatically combined in `ctx.resources.gateway`. The new `VoiceStateTracker`, exposed through `bot.voiceStates` and `ctx.voiceStates`, tracks joins, channel changes, leaves, `voiceStatesSync`, the `ready` snapshot, and eviction on `channelDelete`/`guildDelete`/`destroy`. `users.auditLogs` accepts `AuditLogQueryInput` (`limit`, `userID`, `actionType`, `before`, `after` with `AUDIT_LOG_OPTIONS` / `AUDIT_LOG_CURSOR`), exposes normalized `changes` and `options`, requires `ViewAuditLog` in context, and adds `mockAuditLogEntry` / `createMockAuditLogs` in `yuzuha/testing`.
- **Rich webhooks, collector filters, and presence rotation:** `webhooks.send` and `webhooks.editMessage` accept rich payloads (up to 10 embeds, binary or URL attachments, `allowedMentions`, and `threadID`, validated with `WEBHOOK_ATTACHMENT` / `WEBHOOK_OPTIONS`). `webhooks.edit` accepts `{ name?, avatar?, channelID? }` and `reason`, checking `ManageWebhooks` in both source and destination channels when moving a webhook. The new `webhooks.fetchMessage` reads normalized messages with authorization. `awaitMessage`, `awaitReaction` (positional arguments or `AwaitReactionInput`), `collectMessages`, and `collectReactions` expose the full `IncomingMessage` and a synchronous `filter` predicate, cleaning up listeners and timers immediately on exceptions. `users.setPresence` and `bot.setPresence` accept the full `PresenceInput` (`activities`, `customStatus`, `afk`), alongside `bot.rotatePresence({ entries, intervalMs, random? })` (`PRESENCE_OPTIONS`).
- **Periodic cache sweepers, instance discovery, and `doctor`:** the new `YuzuhaOptions.cacheSweepers` option (`messages`, `members`, `users` with `CACHE_SWEEPER_OPTIONS`) and `bot.startCacheSweepers()` / `bot.stopCacheSweepers()` controls are integrated into `login()` and `destroy()`. The new `YuzuhaOptions.discovery` option and `Yuzuha.fromDiscovery(origin, options?, connectOptions?)` factory (`DISCOVERY_OPTIONS`) resolve endpoints via `Client.fromDiscovery` and rebind transport, resources, CDN, events, logs, and voice states. `defineConfig` accepts `clientOptions`, `discovery`, and `cacheSweepers`, and `yuzuha doctor` adds an offline `client` check to diagnose shards, discovery, and caches.

## 0.6.0 · 17/11/2026

A multilingual message catalog, rich customizable typed arguments, scoped cooldowns, owner controls and an entry gate, plugin lifecycle with a DI container, Prometheus metrics, an HTTP health check server, and `GuildSettings` — this Yuzuha library update was prepared on 17/11/2026 (0.6.0).

**Behavior notes**
- `ArgumentValue` changes to `unknown` to accommodate `arg.custom<T>(...)`, `arg.member()` (`MemberInfo`), and `arg.url()` (`URL`). `defineCommand` preserves full static inference in `ctx.args` and `ctx.flags`, while direct calls to `parseArgumentsAsync` / `parseFlagsAsync` support async parsers outside automatic bot dispatch.
- `bot.plugin(...)` remains synchronous for declarative plugins and those with synchronous `setup`, and returns `Promise<this>` when `plugin.setup` returns a `Promise` (`AsyncYuzuhaPlugin`).
- `RateLimiter.cooldown(key, durationMs, maxUses?)` accepts an optional `maxUses` (compatible with existing 2-argument limiters), and the persisted `SQLiteStore` schema stays at `3` with no data migration. All default `pt-BR` messages in `DEFAULT_MESSAGES` are preserved.

- **Message catalog and localization (`messages` and `locale`):** new `MessageCatalog`, `DEFAULT_LOCALE` (`'pt-BR'`), `DEFAULT_MESSAGES`, `createTranslator`, `YuzuhaOptions.messages` (an inline partial catalog or `{ defaultLocale?, locales? }` with cascading subtag fallback), `YuzuhaOptions.locale` (fixed or a sync/async function resolved before tokenization and `ctx.prepare()`, with message and locale options validated by `ConfigError('MESSAGES_OPTIONS')`), `ctx.locale`, and `ctx.t(key, ...args)`. Localization covers argument and flag errors, `ArgumentBag`, `commandUsage`/`commandHelp`, authorization, cooldown, and event guards, moderation, `PartialModerationError`, and `userError`.
- **Custom arguments, native builders, and `ctx.locals`:** `bot.argumentType(name, definition)` and `arg.custom<T>(name)` support synchronous and asynchronous parsers with static inference (`YuzuhaError('ARGUMENT_TYPE')`). New builders are `arg.channel()`, `arg.role()`, `arg.member()` (resolving `MemberInfo` via `resources.users.member` or `transport.member`), `arg.url({ protocols? })` (blocking dangerous schemes and credentials), and `arg.enum([...])`, along with `channelID`, `roleID`, and `parseArgumentsAsync`/`parseFlagsAsync`. The open `YuzuhaLocals` interface is available on `ctx.locals`, and the `YuzuhaOptions.context` factory runs for each command and event dispatch.
- **Scoped cooldowns, owners, and the entry `gate`:** `Command.cooldown` and `ctx.cooldown(...)` accept `CooldownOptions` (`duration`, `scope`: `'user' | 'channel' | 'guild' | 'global'`, `uses` in `MemoryRateLimiter` / `RateLimiter`, and a sync/async `bypass` predicate), inherited by subcommands. Adds `owners`, `devGuilds`, `bot.isOwner(userID)`, `ctx.isOwner()`, `Command.ownerOnly` (`GuardReason` `'OWNER_ONLY'`), `Command.devOnly` (`'DEV_ONLY'`), and a `YuzuhaOptions.gate` pre-routing filter that runs before dynamic prefix resolution, deduplication, and `onUnknownCommand`.
- **Help rendering, dispatch, DI, and plugin lifecycle:** `YuzuhaOptions.helpRenderer` customizes `bot.help`, `ctx.help`, `$help`, and group help while filtering hidden commands, alongside `mentionPrefix` (`<@botID>` / `<@!botID>`) and `allowBots` (which always blocks the bot's own `transport.botID`). The new typed DI container offers `createServiceKey<T>(description)`, `bot.provide`/`hasService`/`get`/`resolve`, and `ctx.get`/`resolve`. `YuzuhaPlugin` gains `dependsOn`, sync/async `setup` with atomic rollback on failure, reverse-order (LIFO) `teardown` in `destroy()`, and `await bot.unplugin(name)` to remove the plugin's commands, middleware, events, functions (`unregisterAll`), argument types, and services.
- **Observability (`MetricsSink`, `yuzuha/metrics`, `health`) and `GuildSettings`:** a new `MetricsSink` port (`YuzuhaOptions.metrics`, resilient to exceptions) and a dependency-free Prometheus 0.0.4 text exporter in `yuzuha/metrics` (`PrometheusMetrics`, `createPrometheusMetrics`). Adds `bot.health()`, `startHealthServer` (`/health`, `/healthz`, `/metrics`), and `--health-port` / `--health-host` flags in `yuzuha run` and `yuzuha dev`. The new `GuildSettings<Schema>` service builds on `Store` with declarative validation, LRU+TTL caching, per-guild coalescing, explicit invalidation, and a `guildPrefix(settings, key, fallback)` helper integrated with `prefixCache`.

## 0.5.0 · 17/11/2026

In-memory copy-on-write snapshots, coalesced writes and compact JSON in `JsonStore`, normalized SQLite schema 3, and distributed `RateLimiter` and `Lock` ports — this Yuzuha library update was prepared on 17/11/2026 (0.5.0).

**Behavior notes**
- **SQLite internal schema change (`schema 3`):** when opening a legacy SQLite database (`yuzuha_state`, schema 2) for writing, `SQLiteStore` automatically migrates it to normalized tables in a transaction. Earlier library versions cannot open databases migrated to v3. Back up first (`yuzuha data backup`). `State` and `StateBackup` remain compatible.
- `JsonStore` now serializes compact JSON by default (`pretty: false`; pass `{ pretty: true }` for indentation) and rejects operations after `close()` with `StoreError('STORE_CLOSED')`.
- With the default in-memory limiter or any synchronous `RateLimiter`, `ctx.cooldown(...)` stays synchronous. With an asynchronous `RateLimiter` (such as Redis), native commands that call `ctx.cooldown` directly must use `await ctx.cooldown(...)`.

- **Snapshots and incremental validation (`MemoryStore`):** reads in `MemoryStore` use structural copy-on-write snapshots, and `update()` validates only the changed slices or keys (`validateVariableValue`, `validateExpiration`, `validateCasesForGuild`, `validateSchedules`, `validateScheduleHistory`). This preserves isolation from caller mutations, cloning of return values before committing, and rollback on failure.
- **Coalescing and compact format (`JsonStore`):** `new JsonStore(path?, options?)` accepts `JsonStoreOptions` (`flushMs`, `pretty`, `onError`, `timers`, validated with `ConfigError('JSON_STORE_OPTIONS')`), groups concurrent bursts of `update()` into a single atomic disk commit, and exposes deterministic `flush()` and `close()` methods.
- **Normalized SQLite (`schema 3`):** `SQLiteStore` persists data in `yuzuha_meta`, `yuzuha_variables` (`WITHOUT ROWID`), `yuzuha_raw_variables`, `yuzuha_cases`, `yuzuha_schedules`, and `yuzuha_schedule_history`. It reuses cached `StatementSync` objects, implements `readVariable` and `queryVariables` directly in SQL without hydrating the full state, offers atomic claims and recovery (`claimDueSchedules` and `recoverSchedules`) for the `Scheduler` when no external `lock` is active, synchronizes only changed data, and preserves read-only CLI inspection (`v2` and `v3`) without modifying the file.
- **Distributed ports (`RateLimiter` and `Lock`):** new `RateLimiter` contracts (`MemoryRateLimiter`, `YuzuhaOptions.rateLimiter`) support synchronous or asynchronous cooldowns and deduplication. `Lock` / `LockLease` (`MemoryLock`, `YuzuhaOptions.lock`, `SchedulerOptions.lock`, validated with `ConfigError('LOCK_OPTIONS')`) provide mutual exclusion, heartbeat lease renewal, and cross-process coordination in the `Scheduler`, while injected instances remain caller-owned.
- **Store benchmark:** `benchmarks/store-throughput.mjs` measures throughput (`updateSingle`, `readVariable`, and `queryPrefix`) and on-disk size for 100 to 100,000 variables in `MemoryStore`, `JsonStore`, and `SQLiteStore`.

## 0.4.0 · 17/11/2026

High-volume dispatch, fewer REST calls, typed errors, guard hooks, Pino-compatible logging, and bounded shutdown — this Yuzuha library update was prepared on 17/11/2026 (0.4.0).

**Behavior notes**
- `onCooldownCapacity` in `rateLimits` now defaults to `'evict'` when `maxCooldowns` is reached, evicting the entry that expires soonest and logging `rate_limit.evicted` instead of failing commands with `COOLDOWN_CAPACITY`. Pass `onCooldownCapacity: 'throw'` to retain the error.
- Configuration, storage, and transport failures now use `ConfigError`, `StoreError`, and `TransportError` (all subclasses of `YuzuhaError`, with the same codes listed in `YUZUHA_ERROR_CODES`).
- `onError(error, ctx, info)` now receives a frozen `ErrorReportInfo` object as its third argument (`source`, `event?`, `ctx?`, `executionID?`). Existing callbacks with 1 or 2 arguments remain compatible.
- `FluxerTransport.edit`, `delete`, and `react` make direct requests to REST routes without first calling `fetchMessage`.

- **Transport and permissions:** `FluxerTransport.member()` sorts roles in a single pass with `compareSnowflake` (without `BigInt`) and fetches the channel in parallel via `Promise.all`. `AuthorizationService`, `CommandContext.prepare()`, and `bindAuthorizedResources` share a per-execution `MemberMemo` that deduplicates in-flight promises and invalidates them after role or overwrite mutations. The new `MemberCache` (`YuzuhaOptions.memberCache`) provides an LRU+TTL cache automatically invalidated by gateway events. `MockTransport` exposes `calls` counters and `resetCalls()`, alongside the `benchmarks/rest-calls.mjs` benchmark.
- **Scheduling and TTL cleanup:** the `Scheduler` replaces fixed 1s polling with a timer set to the next due time (capped by `pollMs`, which defaults to 30s) using the bot's injected `timers`. It spaces background recoveries by `leaseMs / 3` and scans claims and `globalConcurrency` saturation in a single pass. `VariableService` now lazily purges expired TTL keys during write transactions, and `YuzuhaOptions.variables` and `bot.sweepVariables()` support incremental background sweeps.
- **Concurrency, prefixes, rate limits, and collectors:** the new `YuzuhaOptions.concurrency` (`max`, `perGuild`, `maxPending`) provides per-guild fairness with a FIFO queue and a `dispatch.dropped` event. `YuzuhaOptions.prefixCache` (`ttlMs`, `max?`) and `bot.invalidatePrefix()` provide LRU caching for dynamic prefixes, and the 256-entry `ValidatedPrefixCache` reuses frozen arrays. Deduplication uses two time buckets that rotate and can be configured via `rateLimits`. Collectors use a bounded ring buffer (`maxBuffer`, default `1_000`) and clear `collector.collected`. The gateway prefilters bot messages and static prefixes before `incoming()`, the registry precompiles flag maps, and `route()`/`CommandRegistry` use index scanning instead of regular expressions to split input.
- **Errors, hooks, and retries:** adds `YUZUHA_ERROR_CODES`, `isYuzuhaError(error, ...codes)`, `TransportError`, `StoreError`, and `ConfigError`. `YuzuhaOptions.errorReply` customizes error replies. `YuzuhaOptions.hooks` (`onCooldown`, `onDenied`, `onUnknownCommand`), along with `GuardError.remainingMs` and the reason `'CHECK_FAILED'`, let callers intercept guard failures and unknown commands before the default error. `TransportRetryPolicy` adds `backoff`, `maxDelayMs`, `jitter`, `random`, `retryOn`, and a `delayMs` field on `transport.retry`.
- **Observability and lifecycle:** the new `YuzuhaOptions.logger` (Pino-compatible, with `false` to silence fallback logging) and `createConsoleLogger({ level? })` route logs by level without changing command results. `currentExecution()` (`AsyncLocalStorage`) propagates `executionID`, source, and owner through handlers, retries, errors, TTL, and scheduling (`destroy()` returns early only for the execution owner). `destroy({ timeoutMs })`, `bot.handleSignals()`, and CLI handlers for `timeoutMs`, `unhandledRejection`, and `uncaughtException` bound shutdown draining and log `shutdown.timeout`.

## 0.3.2 · 09/11/2026

Message cleanup with `ctx.purge`, TTL for existing messages, a resolver that can default to the author, and an emoji registry — this Yuzuha library update was prepared on 09/11/2026 (0.3.2).

**Behavior notes**
- `messages.bulkDelete` accepts an optional third argument, `{ fallback?: 'each' }`. The original signature remains valid.
- `MessagesResources.purge` is optional (`purge?`). With adapters that omit it, `ctx.purge` fails with `NATIVE_UNAVAILABLE` without breaking existing implementations.
- `MemberService.resolveUser` accepts an optional query and `{ default?: 'author' | userID }`. Calls with one argument behave as before.

- `ctx.purge(count, { of? })` deletes the latest `count` messages in the channel (1 to 1000, optionally from a single author) and also deletes the command message without counting it toward the limit. Returns `{ deleted, via }`: `via` is `'bulk'` or `'each'` if the bulk route fails and deletion falls back to one message at a time.
- `messages.purge(channelID, { limit, authorID?, include? })` lists the latest `limit` messages, filters by author, prepends the deduplicated `include` IDs, and tries the bulk route. A route failure (such as 404/405) falls back to deleting messages individually. Per-ID failures propagate as before, and `deleted` does not count the removed `include` messages (`deletedIDs` contains them).
- `messages.bulkDelete(channelID, ids, { fallback: 'each' })` retries deletion one message at a time only when the bulk route itself fails. `ctx.resources` requires `ManageMessages` for both the author and the bot for `purge` and `bulkDelete` in guild channels.
- `ctx.expire(messageID, ttlMs, channelID?)` schedules deletion of an existing message. It is the scheduled counterpart to `ctx.delete`, with the same `ttlMs` validation (1s–24h) and injectable `deleteLater` as `send`/`reply`.
- `ctx.members.resolveUser(query?, { default? })` resolves a mention or ID as before. When the query is empty or omitted, `default: 'author'` resolves the context author, including in DMs without a guild. An ID or mention in `default` can also serve as a fallback.
- `YuzuhaOptions.emoji` registers a map of names to emojis, exposed through `bot.emoji` and `ctx.emoji` in commands and context events. The map is live, so mutations appear in contexts. To change it at runtime, update `bot.emoji` or create a new bot with new options.
- `CommandContextLike` types `purge`, `expire`, and `emoji` alongside its existing members.

## 0.3.1 · 06/11/2026

Typed guard errors, transport retries, resolvers, and channel and CDN helpers — this Yuzuha library update was prepared on 06/11/2026 (0.3.1).

**Behavior notes**
- `GuardError.reason` is an additive change (`code: 'GUARD'` is unchanged). `ctx.mod.can*` returns `false` for `MEMBER_NOT_FOUND`.
- `YuzuhaOptions.retry` is ON by default (`{ requests: 1, delayMs: 750 }`) for transient network failures only. `send`/`reply` retry only when the failure proves the message was not sent.
- `Resources` adds required methods: `users.bannerURL`, `users.resolveBan`, `channels.lock`/`unlock`, and the `merge` option for `overwrite`. Full adapters must implement these additions.

- `GuardError` gains a typed `reason` (`GuardReason`, e.g. `PERMISSION_MISSING_AUTHOR`, `HIERARCHY`, `SELF_TARGET`, `MEMBER_NOT_FOUND`, `NOT_BANNED`, `COOLDOWN`) and the `isGuardReason(error, ...reasons)` helper. Messages and `code: 'GUARD'` are unchanged.
- Missing moderation targets now result in `GuardError`: `MEMBER_NOT_FOUND` (`Membro não encontrado.`) and `NOT_BANNED` (`Este usuário não está banido.`). The adapter maps them using the SDK's `code`/`status`. `ctx.mod.can*` returns `false` in these cases.
- `ctx.deleteCommandMessage()` deletes the command message and falls back from `reply` to `send`. `transport.reply` resends without a reference when the target no longer exists (404).
- `ctx.send`/`ctx.reply` accept `{ ttlMs }` (1s–24h) and schedule deletion through the bot's injectable `timers`. Pending deletions are canceled in `bot.destroy()`, and failures reach `onLog` as `message.ttl_failed`.
- `YuzuhaOptions.retry` controls transport retries (`{ requests: 1, delayMs: 750 }` by default; `false` disables them) for transient network failures only, as detected by `error.code`/`cause.code`. API errors are never retried. Retries emit `onLog` event `transport.retry`.
- `ctx.members.resolve`, `resolveUser`, and `resolveBan` resolve free text (mention, ID, exact name, or prefix, ignoring case and accents) to `found`/`ambiguous`/`missing`. `users.resolveBan` exposes the same behavior in resources with a `BanMembers` guard.
- `createTestBot({ authorization: 'off' })` exposes raw resources in tests (`unsafeDisableResourceAuthorization`, test-only and logged as `authorization.disabled`). `CommandContextLike` types the context helpers.
- `arg.user().anywhere()` binds a mention or ID anywhere in the input to the argument (`purge 2 @user`), removing the token before positional parsing and `rest()`.
- `users.bannerURL(userID, guildID?)` resolves the profile banner (guild first), and `UserProfileInfo` includes `bannerURL`. Animated assets (`a_*`) use `.gif` in all info objects.
- The new `cdn`/`ctx.cdn` builds CDN URLs without a native client (`avatar`, `banner`, `guildIcon`, `memberBanner`, `emoji`, `sticker`, `asset(url, { size, format })`). `YuzuhaOptions.cdn.mediaBase` sets the base URL.
- `channels.overwrite` gains `merge: true` to PATCH bits (`allow`/`deny`/`neutral`) without changing unrelated bits. `channels.lock`/`unlock` idempotently lock or unlock the permission for the channel type (`SendMessages`/`Connect`).
- The new `cleanReason(text, { maxLength? })` strips mentions and truncates text to the moderation reason length limit.
- New exports `formatDuration(ms)` (pt-BR, e.g. `10 minutos`) and `MAX_TIMEOUT_MS` (28 days) alongside `parseDuration`. `CaseRecord.duration` is always in milliseconds.

## 0.3.0 · 04/11/2026

Function mode is separate from the root entry point, and `yuzuha/canvas` is compatible with `@napi-rs/canvas`. This Yuzuha library update was prepared on 04/11/2026 (0.3.0).

- `yuzuha/canvas` now exposes the in-process N-API API: `createCanvas`, `loadImage`, `registerFonts`, `GlobalFonts`, `Path2D`, `ImageData`, `DOMMatrix`, and the remaining exports from `@napi-rs/canvas`. `loadImage` downloads HTTP(S) URLs through `HttpService` with a private network guard, byte limit, format inspection, and cancellation. Without the peer dependency, the exports fail with `CANVAS_DEPENDENCY`.
- `ctx.canvas.send(canvas)` accepts an N-API canvas and sends it as an attachment with the same options as the builder. `ctx.canvas.loadImage(source)` uses the context's HTTP service and signal. `ctx.canvas` still offers the builder (`create`/`send(builder)`) unchanged.
- The card builder moved to `yuzuha/canvas/card` and still renders in a child process with the same limits.
- Function mode is isolated in `src/functions/`. `yuzuha/functions` exports `functions()`, which returns a `ScriptEngine` with builtins registered. `new Yuzuha({ engine: functions() })` or `bot.useEngine(engine)` installs the engine. Commands with `code`, subcommands with `code`, script events, and `plugin.functions` fail with `FUNCTIONS_REQUIRED` without an engine. The CLI injects `functions()` automatically, so `yuzuha.config.js` works as before.
- **Breaking changes:** `import { createCanvas } from 'yuzuha/canvas'` now creates an in-process N-API canvas. To use the builder, migrate to `import { createCard } from 'yuzuha/canvas/card'`. `bot.runtime`, `bot.enableFunctions()`, and `YuzuhaOptions.limits` were removed. Install the engine explicitly and use `bot.engine` or `functions({ limits })`. Without an engine, `code:` and `scriptEvent` throw `FUNCTIONS_REQUIRED`.
- New native resources: `channels.sendTyping`, `channels.slowmode` (read), `channels.rtcRegions`, `messages.bulkDelete`/`bulkDeleteOwn`/`acknowledgePins`/`clearReadState`, `users.createDM`, and `cache.sweepUsers`/`sweepChannels`/`sweepGuilds`. `bulkDelete` requires `ManageMessages` for both the author and the bot in the channel, deduplicates IDs, and limits the batch to 100 (`BULK_DELETE_LIMIT`).
- The parity matrix now distinguishes `coberto-recurso` (covered through `ctx.resources`, which functions also use) from `coberto-nativo` and uses `só-SDK` for constants, pure helpers, and data classes re-exported by `yuzuha/sdk`. Internal members (`_`, `Flags`, `fromOrCreate`, `[Symbol.iterator]`) and data properties of SDK objects are classified as SDK-only. SDK events without a script function count as covered natively through `bot.on`/`bot.client.on`.
- Additional native resources: `webhooks.editMessage`/`deleteMessage`, `channels.addRecipient`/`removeRecipient` (group DMs; only the owner can add recipients or remove others, and `channels.get` returns DMs with `recipientIDs`/`ownerID`), `messages.purgeDM` (notes channel), `threads.setLocked`/`editSelf`/`editDefaults`, `channels.editThreadDefaults`/`setDefaultForumLayout`, `expressions.createStickersBulk` (validates batches and preserves partial failures), `users.discoveryStatus`/`applyForDiscovery`/`editDiscoveryApplication`, and `RoleInfo.hoistPosition`. A second batch adds `users.me`/`transferOwnership`/`withdrawDiscoveryApplication`, `roles.setRoleHoistPositions`/`resetRoleHoistPositions` (ManageRoles and hierarchy), `messages.deleteAttachment` (ManageMessages unless it is your own message)/`sendTo`, `cache.cascadeChannel`/`cascadeGuild` and `stats().cascading`, `bot.isReady()`/`bot.uptime`/`bot.assertReady()` (`BOT_NOT_READY`), `ctx.mod.canBan`/`canKick`/`canModerate` (boolean results, same hierarchy), and `spoiler` in `AttachmentSpec`/`BinaryAttachmentSpec`. The matrix adds `coberto-equivalente` (verified mappings in `scripts/parity-equivalents.json`) and reaches zero `lacuna` entries.
- **Public contract**: the `Resources` interfaces add required methods across the entire chain (`channels.sendTyping`/`slowmode`/`rtcRegions`/`addRecipient`/`removeRecipient`/`editThreadDefaults`/`setDefaultForumLayout`, `messages.bulkDelete`/`bulkDeleteOwn`/`acknowledgePins`/`clearReadState`/`purgeDM`/`deleteAttachment`/`sendTo`, `webhooks.editMessage`/`deleteMessage`, `threads.setLocked`/`editSelf`/`editDefaults`, `expressions.createStickersBulk`, `users.createDM`/`me`/`transferOwnership`/`discoveryStatus`/`applyForDiscovery`/`editDiscoveryApplication`/`withdrawDiscoveryApplication`, `roles.setRoleHoistPositions`/`resetRoleHoistPositions`, `cache.sweepUsers`/`sweepChannels`/`sweepGuilds`/`cascadeChannel`/`cascadeGuild`). Full `Resources` adapters must implement them. There are 7 type exports through `yuzuha/sdk/types`, and internal and data members are classified as `só-SDK`.
- The documentation was rewritten around the native JS/TS experience. Function mode guides moved to `docs/functions/`, with an index explaining how to enable it with `engine: functions()`.
- SDK 3.3.0, Node >=22.13, and persisted schema 2 remain compatible. See [VERSIONING.md](VERSIONING.md#migrating-to-030) before updating.

## 0.2.1 · 03/11/2026

Broader native parity with Fluxer.js: mirrored SDK subpaths, re-exported companion packages, and new resource areas for the gateway, instance, authenticated user, and cache. This Yuzuha library update was prepared on 03/11/2026 (0.2.1).

- `yuzuha/sdk` now mirrors the subpaths of `@fluxerjs/core`: `yuzuha/sdk/client`, `/errors`, `/message`, `/cluster`, and `/internal`. The consumer test now compares each subpath's exports with the corresponding package.
- The monorepo's companion packages are re-exported as `yuzuha/sdk/types` (with `/routes`), `yuzuha/sdk/rest` (with `/request-manager`), `yuzuha/sdk/ws`, `yuzuha/sdk/builders`, `yuzuha/sdk/collection`, and `yuzuha/sdk/util`. They become direct dependencies. `yuzuha/sdk/voice` and `yuzuha/sdk/sharding` re-export the corresponding optional peers.
- Four new areas in `ctx.resources` and `bot.resources`: `gateway` sends raw gateway requests for members, counts, unread forum items, thread subscriptions, and per-shard payloads; `instance` describes the instance, gateway, application, and emoji/sticker metadata; `self` covers the authenticated user with sudo verification; and `cache` exposes statistics, limits, and cleanup.
- `collectors.collectMessages` and `collectReactions` return an `AsyncIterable` over SDK collectors with `timeMs`/`max`/`signal` limits and guaranteed cleanup. Reactions require `messageID`, as in the SDK collector. `ReactionVote` gains an optional `messageID`.
- `messages.bulkFetch` fetches message windows by channel, hydrated by default or as raw payloads with `hydrate: false`. `messages.searchAll` uses the client's global search with the same filters and pagination as `search`.
- The new areas act as direct authorities under the shared authorization layer, following the same contract as `users` and `messages`. The command signal cancels streams.
- **Updating integrations:** full custom `Resources` implementations must provide `gateway`, `instance`, `self`, and `cache`. `CollectorsResources` and `MessagesResources` also gain methods. `@fluxerjs/sharding` declares an exact peer dependency on `@fluxerjs/core` 3.0.0. Consumers who install it need `overrides` for the pinned core version. See [VERSIONING.md](VERSIONING.md) before updating.

## 0.2.0 · 02/11/2026

Full embed support through one API in native and function mode, with an automatically generated SDK parity matrix. This Yuzuha library update was prepared on 02/11/2026 (0.2.0); the Git tag `v0.2.0` points to this version.

- `Embed` accepts `url`, `timestamp`, `author` with an icon and link, `footer.iconURL`, alt text for images and thumbnails, and optional `fields[].inline`. In `$color` and `$embedFromObject`, colors can be `#RRGGBB`, an `r,g,b` tuple, or a simple name. The native `Embed` type still takes a number. `embed()` validates a typed embed in the native API, and `yuzuha/sdk` still exposes the SDK's `EmbedBuilder`.
- The native API accepts up to 10 embeds per message, as well as `tts`, `stickerIds`, `flags`, `allowedMentions`, and `reply`. By default, mentions remain disabled and replies do not ping the original author. Allowing mentions requires `MentionEveryone` for the author, and TTS requires `SendTtsMessages`.
- Fourteen new functions: `$url`, `$embedTimestamp`, `$author`, `$footerIcon`, `$imageAlt`, `$thumbnailAlt`, `$fields`, `$addField`, `$removeField`, `$editField`, `$embedFromObject`, `$embeds`, `$addEmbed`, and `$messageOptions`. `$field` accepts an empty value for inline fields.
- `$fetchMessage` and `$messages` return normalized `embeds`, with read-only `type`, `provider`, `video`, `audio`, `nsfw`, and `children`.
- Breaking change: `MessageInfo.embeds` is required for custom `MessagesResources` implementations. Script message objects reject unknown keys; previously, such keys became an embed without validation. See [VERSIONING.md](VERSIONING.md#migrating-to-020).
- `npm run docs:generate` generates [PARITY-MATRIX.md](PARITY-MATRIX.md), which classifies each SDK export as covered by scripts, covered by native code, SDK-only, or a gap. A test fails if the SDK adds an export without an area.
- The function mode catalog grows from 322 to **336** functions. [FUNCTION-GAPS.md](functions/FUNCTION-GAPS.md) now reflects the actual count.

## 0.1.9 · 29/10/2026

Optional card composition for commands, events, and function mode, with local fonts and isolated rendering. This Yuzuha library update was prepared on 29/10/2026 (0.1.9).

- `yuzuha/canvas` offers a typed builder for text, images, avatars, shapes, gradients, shadows, badges, and progress indicators. The root entry point and function mode can still be imported without installing `@napi-rs/canvas`. The backend loads only in the child process during rendering.
- `ctx.canvas.send` and `bot.contextEvent` let you attach images in commands and in events without a message. Specify the channel explicitly if the event does not provide one.
- Twelve `$canvas*` functions keep scenes private to each execution and expand the canonical catalog from 310 to **322**. Quotas, cancellation, and limits propagate through `$try`.
- Inter 4.1 Regular and Bold ship with their original files and the OFL license. Custom fonts may come from raw bytes, configured aliases, or HTTP subject to the context's policy.
- Canvas and Sharp share a limit of two concurrent processes, with no implicit queue. Canvas does not depend on Sharp, and `yuzuha/images` keeps its existing contract.
- The profile, welcome, and ranking examples are available in JS, TS, and function mode and generate nine PNGs offline. Tarball tests verify imports without peer dependencies and actual Canvas rendering without Sharp.
- SDK 3.3.0, Node >=22.13, and persisted schema 2 remain compatible.

## 0.1.8 · 28/10/2026

Bot templates, Fluxer.js search and pagination, shared authorization, and fixes to limits, streams, and cooldowns. This Yuzuha library update was prepared on 28/10/2026 (0.1.8).

- The CLI offers seven JS/TS templates through `templates` and `init --template`: simple, multifunctional, moderation, community, economy, entertainment, and utility. The multifunctional template has 24 root commands. Projects include configuration, examples, and offline tests. The default scaffold and `--functions` remain available.
- The distribution preserves the CLI's executable bit and tests installation, types, and dispatch for all 14 template/language pairs from the tarball.
- Four new functions grow the catalog from 306 to **310**: `$searchMessagesAdvanced`, `$pinnedMessagesPage`, `$reactionUsersPage`, and `$threadMember`. Their resources and types are also available in the native API.
- Search supports content, phrase, author, channel, mention, attachment, ID, and sort filters without requiring search text. Scripts and the adapter share validation, which copies arrays and limits the options to 32 KiB. The previous search remains available and still accepts an empty cursor.
- Pinned-message pages preserve pin order, timestamps, `hasMore`, and the ISO cursor. Reaction pages preserve `hasMore`/`nextAfter`, including for legacy array responses. Individual thread-member lookups include flags and mute metadata and default to the context author in scripts.
- Context-based emoji and sticker mutations require `ManageExpressions` for both the author and the bot in the current guild. Emoji creation checks permissions before downloading and rechecks them before creating the resource. Guards are not caught by `$try`.
- `$jsonEncode` preserves guards, limits, cancellation, loop control, and `PartialModerationError`. Increments, array removals and additions, and path updates validate their output before committing. Rejected operations preserve the previous value, TTL, or absence.
- The runtime's cooperative deadline uses a monotonic clock. Overlapping or nested external waits subtract their elapsed time only once, without granting extra time twice.
- HTTP validates IPv4/IPv6 subnets, including IPv4-mapped addresses, link-local addresses, and special-purpose networks. Public IPv6 literals work without a DNS lookup. URL credentials and GET/HEAD request bodies are rejected.
- Redirects preserve methods as specified by the Fetch standard and remove content headers when dropping the body. Binary responses copy reused chunks. Cancellation releases readers even if the source does not finish cleanup.
- Streamed attachments retain validated metadata while being read and do not leave a timeout scheduled if another reader already holds the source lock.
- Message deduplication and active cooldown lookups no longer scan the cooldown map. Cleanup accounts for expiration and capacity pressure. Renewal and admission reuse expired entries while maintaining the 100,000-entry cap. Malformed flags raise `GuardError` before the handler runs.
- A reproducible benchmark compares the old and new implementations with interleaved samples. The gain is limited to the maintenance work removed. Common scenarios had mixed results, which are documented without claiming a general speedup.
- References, the editor catalog, guides, and JS/TS consumers reflect the new contracts. The SDK stays pinned to 3.3.0, the persisted schema stays at 2, and all seven entry points remain available.
- **Updating integrations:** full custom `MessagesResources` implementations must add `pinnedPage` and `reactionUsersPage`, and `ThreadsResources` must add `member`. Commands formerly authorized for the bot alone may receive `GuardError` on expression mutations. Despite the patch version number, this release changes those contracts. See [VERSIONING.md](VERSIONING.md) before updating.

## 0.1.7 · 23/10/2026

Controllable loops, array comparators, isolated regex, exact decimals, and CLI search, together with the changes prepared in 0.1.6. This Yuzuha library update was prepared on 23/10/2026 (0.1.7).

- `yuzuha functions --search <termo>` filters names, aliases, and descriptions by case-insensitive substring. It accepts a leading `$` and works with category, JSON, catalog export, and plugin filters while preserving result order.
- Searches with no matches exit successfully and return a terminal message or an empty JSON array. Empty, missing, or repeated search terms are rejected. Unknown categories still produce errors.
- Paginated prefix queries for variables include TTL and a cursor. The SQLite index is derived from the snapshot and invalidated by a trigger. Scripts support UTF-8 streaming with backpressure, loop control, and cancellation.
- `yuzuha/images` adds optional PNG/JPEG/WebP transformations with Sharp in bounded, cancellable processes. `ctx.sendStream` reads attachments within a budget and deadline before uploading the bytes required by the SDK.
- The integration audit documents the shard configuration already supported by the core, external process management, and the lack of contracts for components and application commands.
- Tasks support persisted priorities. `globalConcurrency` coordinates claims in the shared store while preserving the local limit.
- **18 new functions**, for a total of **306**: `guildFeatures`, `leaveGuild`, `while`, `break`, `continue`, `arraySortWith`, `sortLeft`, `sortRight`, `regexTest`, `regexMatch`, `regexReplace`, `decimal`, `decimalCompare`, `decimalRound`, `queryVars`, `httpStream`, `httpChunk`, and `httpChunkIndex`.
- `ctx.guildFeatures()` copies the guild's features. `ctx.leaveGuild()` only allows a departure requested by the guild owner, with the same authorization in scripts. Existing custom ports remain valid; a missing resource returns `NATIVE_UNAVAILABLE`.
- Loops restore context on exit. `break` and `continue` propagate through `$try` and affect the innermost loop body. Comparators use stable sorting and a shared budget. Decimals return text and support up to 1000 digits without precision loss from `Number`.
- Regex runs in bounded workers with cancellation, a deadline, and limits on input, matches, and output. The worker ships in the tarball and does not execute JavaScript supplied by a script.
- Includes the dispatch, runtime, and state optimizations, native music APIs, Lavalink v4 integration, and audio bridge described in the 0.1.6 entry. SDK 3.3.0, schema 2, and existing imports remain compatible.
- Gateway and shard errors reach `onError`/`onLog` even without user listeners. Default listeners stay active during shutdown and preserve listeners on injected clients.
- The parser skips runs of plain text while preserving offsets, escapes, and diagnostics. `$httpStream` cleanup does not block the command if the source leaves cancellation pending.
- The library and CLI return to the repository root, with npm installation, Markdown guides, and examples included in the package. The website is archived for future work.

## 0.1.6 · 22/10/2026

Faster dispatch, argument handling, script execution, and state reads, plus native music tools and Lavalink v4 integration. This Yuzuha library update was prepared on 22/10/2026 (0.1.6).

- Deduplication uses a ring buffer with 10000 entries, and ignored messages take a fast path. Static prefixes are reused, the shutdown signal is shared, and services, argument maps, and context variables are created on demand.
- Individual command registration checks for conflicts before insertion without copying the entire catalog. Loading and reloading remain atomic. Simple arguments are tokenized in slices; the quote and apostrophe path avoids repeatedly scanning the token being built. Escapes, flags, and input errors are preserved.
- The parser accumulates text in chunks. The evaluator avoids promises for literals and resolves functions using a weak cache keyed by AST. Validation remains active for external or edited ASTs, preserving order, types, guards, budgets, and partial failures.
- Targeted reads in memory and JSON copy only the requested value and respect TTL and transaction order. Custom stores retain the previous path; `readVariable` is optional. SQLite reuses statements without changing the schema, WAL, or pre-commit validation.
- `yuzuha/music` provides a Lavalink v4 client with authenticated REST and WebSocket connections, session resumption, bounded reconnects, cancellation, request and response limits, byte-budgeted LRU caching, and coalescing of concurrent searches.
- The music manager distributes new players across available nodes and supports bounded per-guild queues, automatic advancement, looping, pause, skip, stop, seek, volume, and filters. Controls and events are serialized. Failed PATCH requests leave pending tracks intact.
- Lost Lavalink sessions are rebuilt with bounded concurrency, restoring position, pause state, and filters and refreshing voice connections. Resumed sessions preserve playback. Events wait for handshake confirmation. Stale responses do not modify the queue.
- Queues support removing, moving, shuffling, and querying pages without copying the entire catalog. Pending controls are capped per player, with capacity reserved for end events. Nodes weigh CPU, players, and frames when distributing load. Playback through the plugin ignores Discord voice counters so it is not incorrectly treated as lost during load balancing.
- Searches with different signals share a request. Each caller can cancel independently, and the request is aborted when all callers cancel. Track and batch decoding and cache and network diagnostics round out the API. Flag parsing avoids temporary maps and objects for each value.
- `FluxerVoice` optionally loads `@fluxerjs/voice` for native WebM/Opus audio. `ctx.voice` and `ctx.music` use configured services and participate in shutdown.
- `FluxerLavalinkBridge` and the `yuzuha-audio` plugin connect Lavalink 4.2.2's Opus output to the Fluxer SDK. They keep a single publication active across track changes, pauses, seeks, and filter changes. Incremental streaming, limits, cancellation, and reconnection release resources per guild. The local integration uses real audio and a real decoder, with simulated LiveKit publication.
- `MockMusicBackend`, `mockTrack`, an offline example, a music guide, and additional benchmarks ship with this version. Before-and-after reports and methodology are in [BENCHMARKS.md](BENCHMARKS.md). SDK 3.3.0, schema 2, and the 288 script functions remain compatible.

## 0.1.5 · 22/10/2026

Subcommands and typed flags, help derived from command definitions, and native tests with a controllable clock, plus generated projects ready to share. This Yuzuha library update was prepared on 22/10/2026 (0.1.5).

- Commands support subcommand trees and flags with type inference, aliases, quoted values, and the `--` separator. Group restrictions still apply when child commands run.
- Help lists arguments, flags, choices, default values, examples, and subcommands. Input errors include expected usage, and the metadata is also available in the JSON output of `check`.
- `createTestBot` in `yuzuha/testing` brings together transport, mock resources, isolated state, messages, errors, and results. The controllable clock lets tests verify cooldowns, TTL, and tasks without waiting in real time. Disposal waits for shutdown.
- `init` uses an npm dependency by default, while `--local` explicitly selects a local installation. JS/TS projects include an example offline test and `npm test`.
- The SDK stays at 3.3.0 and the catalog remains at 288 functions. The new contracts and examples are reflected in the documentation and installed-package validation.

## 0.1.4 · 22/10/2026

Script events, time zone-aware cron, streaming HTTP, and offline maintenance and testing tools, with shared resource authorization. This Yuzuha library update was prepared on 22/10/2026 (0.1.4).

- **19 new functions**, for a total of **288**: events, cron, multipart HTTP, array set operations, bytes, percentages, exact base conversion, message preloading, and bulk emoji creation. The SDK stays at **3.3.0**.
- Role, channel, and webhook mutations in `ctx.resources` check the author and bot, guild, local permissions, and applicable hierarchy in both scripts and native commands. The final operation uses authorized IDs; webhook tokens do not bypass guards.
- `bot.scriptEvent` and `plugin.scriptEvents` support six SDK events with their own immutable data. Partial payloads keep missing fields as `null`. Replies require an available message. Cancellation, errors, logging, and shutdown follow the bot lifecycle.
- The scheduler supports five-field cron, IANA time zones, policies for missed runs, bounded concurrency, and retry jitter. It retains claims, heartbeats, and protection against partial effects, and handles daylight saving time transitions and expressions with no valid occurrence.
- `HttpService.stream` delivers the body incrementally, enforcing timeouts, limits, and cancellation throughout the read. Multipart accepts text and bytes. Per-command policies can only tighten existing host rules and limits. `$try` still does not catch guards or cancellation.
- Transactions reduce redundant copying while preserving isolation and rollback. `StateMaintenance` provides statistics, cursor-based cleanup, and versioned backups. Restore validates conflicts and claims before applying changes and defaults to a dry run.
- The CLI adds `lint --json`, plugin catalog export, `test` with offline JSON scenarios, and `data` for maintenance. Lint and scenario tests do not import user code. Exporting functions from a config requires explicitly naming the trusted file.
- Custom ports must implement the new methods and the `RoleInfo.managed` field; the pinned SDK does not expose that metadata. Authorization and migration changes are documented in [VERSIONING.md](VERSIONING.md).
- Integration fixes preserve real IDs in uncached events, reject missing authors before lookups or access to user data, reject sparse arrays before persistence, and discard HTTP bodies even when redirects fail.
- The editor catalog, generated reference, documentation, and installed-package tests are updated. npm installation and local usage instructions are included. Functional validation runs offline, without logging in to Fluxer.
- The manifest uses the normalized CLI path to avoid publish warnings. The installed-package test also checks `npm exec --offline -- yuzuha --version`.

## 0.1.3 · 21/10/2026

Task history, editor diagnostics, expiring variables, and more Fluxer resources, with integrated cancellation and logging. This Yuzuha library update was prepared on 21/10/2026 (0.1.3).

- **24 new functions**, for a total of **269**: voice moderation, active and archived threads, link channels, content warnings, profiles, live counts, TTL, declarative transactions, and task history and reruns.
- `ctx.mod.move`, `mute`, and `deafen` share guards for author and bot permissions, hierarchy, target protection, and case handling. Partial failures still propagate through `$try` and prevent retries.
- Archived threads preserve members, pagination, and cursors. Normalized profile lookups and gateway counts support timeouts and cancellation. The SDK stays at **3.3.0**.
- The scheduler persists bounded history, supports failure queries and safe manual reruns, renews claims with a heartbeat, and reports maintenance failures to hooks. Shutdown cancels outstanding work and waits for all tracked executions to finish.
- Variables have consistent TTL across memory, JSON, and SQLite. `userFor` explicitly selects another user. `$dataTransaction` runs up to 100 operations across scopes, with rollback, validation, and an output limit before commit.
- The editor reports syntax errors, unknown names, and arity errors in files and JS/TS strings, using UTF-16 positions. JSON plugin catalogs update suggestions and diagnostics without importing workspace code.
- HTTP and collectors automatically receive `ctx.signal`. Cancellation ends waits, removes listeners, and is not caught by `$try`. HTTP response bodies that arrive after cancellation are discarded.
- `onLog` emits structured events with correlation, outcome, and duration, without automatically including command input, error messages, or tokens. There is no telemetry service.
- Contexts create HTTP and collector adapters on demand. Benchmarks add a large catalog, a larger payload, memory measurements over time, and comparison with a compatible baseline, with an optional regression threshold.
- Documentation, migration examples, and package and editor checks are updated. Validation stays offline, with no login or publishing.

## 0.1.2 · 21/10/2026

Message search and sending, member and thread management, editable tasks, transactions across keys, and development tools. This Yuzuha library update was prepared on 21/10/2026 (0.1.2).

- **21 new functions**, for a total of **245**: direct messages, forwarding, search, nicknames, guilds, threads, invites and vanity URLs, cloning, attachments, and scheduling controls.
- Message history supports `before`, `after`, or `around` cursors. Search preserves pagination and Fluxer's indexing state.
- `ctx.members.setNickname` and `$nickname` share reason handling, author and bot permissions, hierarchy, and owner protection. `ctx.members.search` adds search by name.
- Guild and thread editing, joining and leaving threads as the bot, invites and vanity URLs, and expression cloning build on **@fluxerjs/core 3.3.0**.
- `$fileBase64`, `$sendFileBase64`, `$sendAttachments`, and native `sendBytes`/`sendAttachments` support up to ten URL or binary attachments in a single message, with attachment descriptions and with mentions disabled.
- The scheduler supports editing, pausing, resuming, and persistent per-task retry and backoff policies. Running tasks cannot be changed. Scripts can only change tasks belonging to the same author and guild.
- Dispatch failures now reach the scheduler. Guards and fully or partially applied moderation end the task without an automatic retry. Claims prevent a stale completion from deleting a task that has since been claimed again.
- `ctx.data.transaction` offers synchronous operations across multiple keys and scopes, with rollback, pre-commit validation, and isolation in memory, JSON, and SQLite.
- `yuzuha doctor [config] [--json]` checks Node, the SDK, configuration, commands, declared permissions, token presence, and access to the store path without logging in or exposing secrets.
- The VS Code extension ships in the package with a local VSIX installer. It provides autocomplete, argument placeholders in snippets, hover information, and signature help for `.yz`/`.yuzuha` and JS/TS strings. The catalog is generated from the registry, and `yuzuha/tooling` exposes language helpers.
- Reproducible benchmarks cover dispatch, compilation, evaluation, memory, and concurrent transactions, with warmups, samples, and JSON output. Local results do not represent network performance.
- Migration, editor, benchmark, and coverage guides are updated, with offline validation of the new contracts and the installed tarball.

## 0.1.1 · 21/10/2026

More Fluxer.js resources in native and script modes, array operations, and fixes to execution, JSON, and HTTP. This Yuzuha library update was prepared on 21/10/2026 (0.1.1).

- **26 new functions**, for a total of **224**: message reactions, thread members, emoji editing, sticker creation, editing, and deletion, channel and role positions, and categories.
- `$arrayMap`, `$arrayFilter`, `$arraySome`, `$arrayEvery`, `$arrayFind`, `$arrayReduce`, and `$arraySortBy` evaluate expressions anew for each item, with short-circuiting, variable restoration, and the same runtime budgets. `$loopAccumulator` exposes the reduction accumulator.
- `$arrayConcat`, `$arrayFlat`, `$arrayChunk`, `$jsonValues`, and `$jsonEntries` combine and query data without changing the original values.
- `ctx.resources` shares the new operations with scripts. Reaction user and thread member lists accept a limit and pagination cursor.
- `$createEmoji[name;url]` downloads bytes under the HTTP policy and sends base64 to the SDK, fixing a bug that treated the URL as an encoded image. `ctx.http.requestBytes` supports binary downloads without UTF-8 conversion.
- HTTP strips credentials on cross-origin redirects, cancels streams that exceed the size limit, and detects timeouts while reading the body.
- JSON paths no longer follow inherited properties. `$object` and `$jsonMerge` preserve `__proto__` as data. Path-based array writes accept indices from **0 to 9999** to prevent unbounded allocations.
- `$range` terminates correctly at the safe integer bounds. Loops check output between iterations, and `$loopValue` preserves `null` items.
- `$arrayUnique` uses a set to deduplicate primitive values while retaining deep equality for objects. Archiving and locking a thread takes a single SDK call.
- Emoji, sticker, and role resolution preserve transport errors. Failed ID lookups no longer trigger additional list requests.
- `mockResources` accepts partial implementations by method, preserves `this` for private fields, and reports missing resources with `NATIVE_UNAVAILABLE`.
- The generated reference, gap inventory, examples, and offline tests are updated. The SDK remains pinned to **@fluxerjs/core 3.3.0**. The wrappers broaden coverage without promising a function for every SDK method.

## 0.1.0 · 20/10/2026

The first version of Yuzuha as a Fluxer.js framework with optional function mode. Native bots get typed commands, guards, state, moderation, resources, scheduling, and HTTP without loading the script runtime. To use the concise scripting syntax, enable `yuzuha/functions`.

- JS/TS-focused `yuzuha` entry point: `Yuzuha`, `defineCommand`, `arg`, events, context, plugins, middleware, resources, stores, scheduler, HTTP, and `yuzuha/sdk`.
- Function mode is isolated in `yuzuha/functions`: parser, AST, evaluator, `Runtime`, `registerBuiltins`, `script()`, and **198 functions**.
- Builtins are registered on demand. Native commands incur no overhead from them and do not expose the language. `code` enables the mode automatically, and `bot.enableFunctions()` can preload it.
- Commands support prefixes, aliases, typed arguments, cooldowns, permissions, checks, middleware, and atomic directory reloads.
- Typed events, plugins with commands, events, and functions, and idempotent shutdown.
- Shared moderation for JS/TS and scripts, with effective permissions, hierarchy, target protection, and per-guild cases.
- Resources for users, members, guilds, bans, audit logs, presence, roles, channels, messages, pins, attachments, invites, webhooks, emojis, stickers, threads, and forums.
- Collectors with timeouts and author filters, `$confirm`, JSON, arrays, text, numbers, dates, loops, and persistent paths.
- Persistent schedules with retries and orphaned task recovery. HTTP with timeouts, byte limits, an allowlist, and private host blocking.
- In-memory, JSON, and SQLite state with schema 2, transactions, isolated snapshots, and automatic migration from schema 1.
- CLI commands `init`, `check`, `functions`, `run`, and `dev`. JS/TS scaffolds with optional `--functions`.
- `MockTransport`, `mockResources`, and `MemoryStore` for offline validation without logging in or taking real actions.
- **168 offline tests**, **198 functions** in the generated reference, and documentation for the language, framework, API, architecture, state, parity, CLI, and validation.
