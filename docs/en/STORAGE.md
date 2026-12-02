# State, failures, and execution

## Stores

The default is `JsonStore`. `XDG_DATA_HOME` is accepted only if it is an
absolute path; relative paths fall back to `~/.local/share`. If the bot has no
name, the path is:

```text
${XDG_DATA_HOME:-~/.local/share}/yuzuha/default/state.json
```

`new Yuzuha({ name: 'meu-bot' })` uses `yuzuha/meu-bot/state.json`.
Names can contain ASCII letters, digits, hyphens, and underscores. Set the
full path with `new JsonStore('/caminho/state.json')`.

| Store | Persistence | Concurrency |
|---|---|---|
| `MemoryStore` | In-memory only | Per-instance transaction queue |
| `JsonStore` | JSON, schema 2, temporary file + fsync + rename | One writer instance per file |
| `SQLiteStore` | Node's built-in SQLite, normalized v3 schema and WAL | `BEGIN IMMEDIATE` transactions and atomic claims across connections and processes |

Stores open on first access. Creating a bot or running `check` does not
create state. On Linux, new data directories use mode `0700` and state
files use `0600`. Existing directory permissions are unchanged. Tests use
temporary directories and do not access real user data.

`JsonStore` keeps a snapshot in memory. If two bots are meant to share a
file, have them share the same store instance. Do not open two store
instances or use two writer processes for the same JSON file. Use SQLite
if you need multiple instances or writer processes.

`new JsonStore(caminho?, options?)` accepts `JsonStoreOptions`. Invalid options
raise `ConfigError` with code `JSON_STORE_OPTIONS`:

- `flushMs` (integer from `0` to `2147483647`, default `0`): controls how
  disk writes are batched. With `flushMs: 0`, bursts of `update` calls queued
  in the same batch share one atomic commit (temporary file + `fsync` +
  `rename`) and resolve only after the disk write. If the commit fails, the
  whole batch rolls back. With `flushMs > 0`, updates commit immediately in
  memory and schedule one disk flush at the end of the window. If the timer's
  asynchronous flush fails, the state remains pending so it can be retried,
  and `onError` is notified.
- `pretty` (boolean, default `false`): JSON is compact by default
  (`JSON.stringify(state)`). Pass `pretty: true` for two-space indentation
  and a trailing newline (`JSON.stringify(state, null, 2) + '\n'`).
- `onError` and `timers`: an optional hook for timer-triggered flush failures
  and customizable timers for deterministic tests.

Call `await store.flush()` to write any pending state to disk immediately.
`await store.close()` is idempotent. It cancels pending timers, drains and
writes pending changes, and rejects future operations (`read`, `readVariable`,
`update`, and `flush`) with `StoreError('STORE_CLOSED', ...)`. If you inject a
`JsonStore` configured with `flushMs > 0` into `new Yuzuha({ store })`, you are
still responsible for calling `await store.close()` after
`await bot.destroy()` to ensure the final write happens.

Memory, JSON, and SQLite serve `ctx.data.*.get` with a point lookup
(`Store.readVariable(key, now)`). The queue waits for earlier operations,
checks the TTL clock within the serialized operation, and copies only the
selected value. `undefined` means missing or expired; `null` is a valid
persistent value. `Store.read` still provides full snapshots of the `State`
contract (schema 2), and custom stores may implement only `read` and `update`.
In `SQLiteStore`, `open()` prepares and caches all `StatementSync` objects
(cleared in `close()`). `readVariable` and `queryVariables` query
`yuzuha_variables` and `yuzuha_raw_variables` directly, filtering TTLs in SQL
without loading the entire state.

```ts
import { defineCommand, SQLiteStore, Yuzuha } from 'yuzuha';

const store = new SQLiteStore('/caminho/dados/bot.sqlite');
const bot = new Yuzuha({ name: 'meu-bot', store });
bot.command(defineCommand({ name: 'ping', async run(ctx) { await ctx.reply('Pong!'); } }));
await bot.login();

process.once('SIGINT', async () => {
  await bot.destroy();
  await store.close();
});
```

SQLite uses `node:sqlite`, which is available in the minimum supported
Node version. The API may emit an experimental warning in Node versions
where it is still experimental. It is imported lazily, so JSON users do not
load SQLite. `busy_timeout` is 5 s, and `:memory:` is supported for tests.

SQLite storage uses the **normalized v3 schema** with six tables:
`yuzuha_meta`, `yuzuha_variables`, `yuzuha_raw_variables`, `yuzuha_cases`,
`yuzuha_schedules` (with the `yuzuha_schedules_due_idx` index), and
`yuzuha_schedule_history`. Legacy v2 databases (`yuzuha_state`,
`yuzuha_variable_index`, `yuzuha_variable_index_meta`, and the
`yuzuha_variables_dirty` trigger) are migrated atomically to v3 the first time
they are opened for writing (`SQLiteStore`). Read-only CLI commands
(`yuzuha data stats/backup/restore` without `--apply`) work with both v2 and
v3 without modifying bytes on disk. `update()` operations apply only the
differences between the baseline read from the store and the validated state,
so unchanged tables are not rewritten. The public `State` contract remains
at `schema: 2`.

## Ownership and shutdown

The bot closes only the store it created. If you pass `store` in the
options, you are still responsible for calling `close?.()` after awaiting
`destroy()`. This lets bots share a store instance without closing one
another's resources. The CLI manages the config lifecycle and closes its
store when `check`, `run`, or `dev` finishes.

An external call to `destroy()` prevents new dispatches, removes the
listener, waits for active commands, shuts down the client, and closes the
store the bot owns. Any pending login is canceled. The operation is
idempotent.

When a command, middleware, or hook calls `destroy()`, the promise only
acknowledges the shutdown request and lets the handler finish. Draining
still waits for the handler to complete, and an external call can wait for
the drain. Do not close an injected store as soon as the internal call is
acknowledged if commands still depend on it.

## Transactions

```ts
const total = await store.update(state => {
  const next = Number(state.variables['total'] ?? 0) + 1;
  state.variables['total'] = next;
  return next;
});
```

The callback is **synchronous**: do not make requests or use `await` inside
it. If it throws, the state is not committed. The resulting state must
conform to the schema and contain only finite JSON values, with no cycles
or class instances. The store validates the state and copies the return
value before committing. If the return value cannot be cloned, the update
is rejected and no data is committed. `read` returns an isolated snapshot;
modifying it does not change the store.

In `MemoryStore` (and the in-memory layer of `JsonStore`), `read` uses
structural copy-on-write (COW) snapshots. Point reads avoid cloning the
entire state when there is no mutation. Returned objects and slices are
materialized and isolated before leaving the store, so the caller can
modify them without corrupting internal state. Likewise, `update` tracks
changed keys and slices in the draft transaction, validates only what was
touched (or the entire slice if replaced), and applies the patch only after
validation, copying the result, and confirming the `commit`. This preserves
full rollback without revalidating untouched keys. `SQLiteStore` still
decodes, validates, and serializes the full snapshot for each transaction.

`STORE_ASYNC` identifies callbacks that return a promise or thenable;
`STORE_INVALID` identifies state that does not conform to the schema. In
both cases the transaction is not written.

Malformed files and unknown schemas cause `STORE_CORRUPT`. The file is
neither deleted nor reset. Back up the JSON file or database. When backing
up SQLite by copying files, first close all writers and preserve WAL/SHM
files if present. This version starts with schema 2 and automatically
migrates schema 1 state (without `schedules`) on read. Future schemas are not
rewritten.

## Variables, TTL, and scopes

`ctx.data.guild`, `ctx.data.user`, and `ctx.data.global` provide `get`, `set`,
`delete`, `update`, `expire`, and `ttl`. The `user` scope follows the author
across servers; `guild` belongs to the current server. The data belongs to
the bot and does not sync with the Fluxer profile.

```ts
await ctx.data.guild.set('evento', { aberto: true }, { ttlMs: 60_000 });
const restante = await ctx.data.guild.ttl('evento');
await ctx.data.guild.expire('evento', null); // Remove o prazo.
await ctx.data.userFor('123').update('pontos', n => Number(n) + 1, 0);
```

TTL is a nonnegative integer in milliseconds. Zero makes the value absent
immediately. At the exact expiration time, `get` returns the fallback and
`ttl` returns `-2`. A persistent value has a TTL of `-1`. `expire` returns
`false` for a missing or expired key and `true` when it changes a live key.
`expire(nome, null)` removes the expiration. `set` without a TTL replaces
the value with a persistent one. `update` preserves the expiration of a
live key and recreates an expired key from the fallback without a TTL.
A transaction uses the same reference time for every operation.

Expirations are absolute timestamps in `state.variableExpirations`, an
optional field compatible with the old schema 2. Memory, JSON, and SQLite
follow the same rules. There is no per-key timer: standalone reads
(`get`/`ttl`) filter out expired values without writing to disk, whereas
`get`, `update`, `ttl`, `expire`, `delete`, and `set` inside a write transaction
(`transaction`) physically remove expired entries touched by the operation.
While running after `bot.login()`, the bot also sweeps expired entries in
incremental batches according to `options.variables` (`sweepIntervalMs` from
100 to 86400000 ms or `false`, default `60_000`; `sweepBatch` from 1 to
10000, default `500`), or you can sweep manually with `bot.sweepVariables()`.
Changing the system clock affects the remaining time.

`ctx.data.userFor(id)` and `tx.userFor(id)` explicitly select another user.
They require a server context and an ID of 1–128 characters with no leading
or trailing spaces. They make no requests and do not check whether the
user is still on the server. In DMs, the author's own `user` scope and
`global` remain available; `guild` and `userFor` reject the operation.
The command is responsible for the bot's data access policy.

## Data transactions in scripts

`$setVar`, `$setGuildVar`, and `$setUserVar` accept an optional TTL as their
third argument. `$ttlVar`, `$ttlGuildVar`, and `$ttlUserVar` read the TTL;
`$expireVar`, `$expireGuildVar`, and `$expireUserVar` change or remove it.

`$dataTransaction[operations]` takes a JSON array of 1–100 declarative operations:

```text
$dataTransaction[$jsonDecode[[{"op":"increment","scope":"guild","name":"saldo","delta":-10},{"op":"increment","scope":"user","userID":"123","name":"saldo","delta":10},{"op":"get","scope":"guild","name":"saldo"}]]]
```

Each operation specifies `op`, `scope` (`global`, `guild`, or `user`), and
`name`. `userID` is optional and is only allowed for `scope: "user"`.
It follows the rules of `userFor`.

| `op` | Additional fields | Return value |
|---|---|---|
| `get` | `fallback?` | Value or fallback (`null` by default) |
| `set` | `value`, `ttlMs?` | `null` |
| `delete` | None | `null` |
| `increment` | `delta?` (1), `fallback?` (0) | New number |
| `expire` | `ttlMs` (number or `null`) | Boolean |
| `ttl` | None | Milliseconds, `-1`, or `-2` |

The result is an array in the same order as the operations. `increment`
requires finite numbers, including the value already stored. For numeric
values in scripts, use `$jsonDecode[10]` instead of the text `10`.
Unknown fields and invalid operations are rejected. A later failure rolls
back earlier changes and their TTLs. The result is copied before commit, and
the runtime's output budget is checked within the transaction. Output that
exceeds the budget aborts the entire update. Data containing `$...` remains
text. There are no script callbacks, `eval`, requests, or asynchronous
execution inside the transaction.

## Moderation cases and partial failures

Each server gets its own sequence `1, 2, 3`. The record includes the action,
target, moderator, reason, timestamp, and duration when applicable. For an
action that creates a case, the store is read first so invalid state can be
detected before calling the API.

Fluxer and disk storage do not share a transaction. If the API confirms
the action but recording the case fails afterward, the framework throws
`PartialModerationError` with the action and target. The user receives a
message explaining that the action took place and should not be repeated.
`$try` cannot catch this condition. The `onError` callback receives the
cause for diagnosis.

Moderation has no retry mechanism of its own. A network failure after the
request is sent can leave the remote outcome unknown; check the server
before trying again. A crash between the action and the write can also
leave the action without a case. There is no exactly-once guarantee
between the remote service and local storage.

By default, cooldowns and deduplication use an in-memory `MemoryRateLimiter`
per process. Message IDs are deduplicated for 60s (up to 100000 entries),
and cooldowns support up to 100000 active entries. To coordinate multiple
instances, inject a distributed `RateLimiter` into `YuzuhaOptions.rateLimiter`
(see [FRAMEWORK.md](FRAMEWORK.md)).

## Scheduled tasks

Tasks accept optional `paused`, `maxAttempts`, `retryDelayMs`, and
`retryBackoff` fields in the same schema 2. `edit`, `pause`, and `resume`
are atomic updates and reject claimed tasks. A claim identifies a run:
a late completion cannot finalize a newer claim. Local recovery does not
release tasks that are still running in that scheduler.

Tasks from `$schedule` and `ctx.scheduler` are stored in `state.schedules`
(the `yuzuha_schedules` table in SQLite). `Store` exposes optional
`claimDueSchedules` and `recoverSchedules` hooks. When present, as in
`SQLiteStore`, the scheduler claims up to `concurrency` eligible tasks
directly through an atomic SQL `UPDATE`. It orders them by
`(b.priority ?? 0) - (a.priority ?? 0)`, ascending `due`, and insertion
order, while honoring `globalConcurrency`, `missedRun: 'skip'` policies, and
`nextDue` calculations. It releases orphaned leases without loading
variables, cases, or history. Idle ticks or ticks at capacity only run
the read precheck, without a write lock. Stores without these hooks
automatically use the default path through `store.read` and `store.update`.
A recurring task advances `due` by the interval and does not accumulate
missed runs.

By default, operational failures are retried after 30 seconds, up to five
attempts. A task that was running when the process died retains a stale
`runningAt`; after five minutes, `recover` releases it. While the task runs,
the heartbeat renews `runningAt` every 100 seconds by default, preventing
recovery by another instance sharing the same store. The automatic cycle
spaces orphan checks by `Math.max(1000, Math.floor(leaseMs / 3))` (100 seconds
by default) and does not write when no tasks are due. Direct calls to
`recover()` run immediately. Each run dispatches a new message in the
original channel with the original author and goes through the same
guards and limits.

`new Scheduler(store, executar, { leaseMs, heartbeatMs, historyLimit, pollMs,
timers, onEvent, onError })` configures the instance. `leaseMs` must be an
integer of at least 3 ms, and `heartbeatMs` must be positive and shorter
than the lease. `historyLimit` accepts 1–10000 (default 1000). `onError`
receives maintenance failures, including store and heartbeat failures.
Without a hook, only a code is written to stderr. The
`executar(tarefa, signal)` callback supports cooperative cancellation.
`stop` prevents new cycles and cancels runs. `await drain()` waits for
finalization and recording. The bot does both during `destroy`.

History in `state.scheduleHistory` records the task snapshot, claim ID,
start and end times, `success`, `retrying`, or `failed`, the error code,
and whether a retry is scheduled. `history()` and `failed()` return copies.
`retry(idDaExecução, due?)` creates a new task from a terminal operational
failure. Guard rejections and completed or partial moderation actions
cannot be rerun. Retention is limited and is not a permanent audit archive.
The snapshot includes the original command input, but error codes do not
include the exception message or stack.

Scripts use `$scheduleHistory`, `$failedSchedules`, and `$retrySchedule`,
always scoped to the current author and server. Native APIs accept an
optional `ScheduleAccess` to apply the same restriction. Run IDs and task
IDs are distinct.

JSON still allows only one writer instance per file. SQLite coordinates
writers through transactions. The scheduler is not a distributed queue
and does not guarantee exactly-once execution if the process crashes
after the remote effect.

## Trust and limits

The interpreter does not use `eval` or `Function`. It only calls registered
functions. Native JS/TS functions, the config, and command files are trusted
code that runs with the process's permissions. Do not import plugins or
commands from untrusted sources.

Default limits per execution:

| Limit | Value |
|---|---|
| Script size | 100000 characters |
| Parser depth | 64 levels |
| Function calls | 10000 |
| Runtime depth | 64 levels |
| Intermediate text or result per evaluation | 100000 characters |
| Cooperative deadline | 10 seconds |

`new Yuzuha({ limits: { calls: 500, timeoutMs: 3000 } })` changes the runtime
limits. The deadline is checked before and after functions and during
evaluation. It does not interrupt a stuck promise, a synchronous plugin
loop, or a request that has already been sent. The deadline uses a monotonic
clock and is unaffected by changes to `Date.now`. Native functions waiting
for I/O can use `call.wait(promise)` so the wait does not count toward the
deadline. Overlapping waits exclude the shared time only once. Collectors
and `$http` already do this. The deadline is not a CPU or memory sandbox
or a way to cancel API requests.

Moderation guards query current members and roles via REST. Permissions
can still change between the check and the call; Fluxer makes the final
authorization decision. Administrator permissions do not bypass the role
hierarchy. The author's hierarchy check is skipped only for the server
owner. The bot remains subject to its own hierarchy.

## Network and privacy

Yuzuha has no telemetry, analytics, or hosted service of its own. `login`
connects to the gateway and API of the instance configured in Fluxer.js.
Actions send only their payloads to Fluxer; cases stay in the chosen
store. Discovery via `Client.fromDiscovery` makes a network request when
called explicitly. Tokens stay in the environment or in `.env` and are
not written to the store.

Replies, sends, and edits through `FluxerTransport` use `allowedMentions`
without pinging users, roles, everyone, or the author being replied to.
Operations performed directly through `bot.client` follow the original
SDK's options and defaults.

## Maintenance, statistics, and backups

`StateMaintenance` takes a store and works offline with memory, JSON, and SQLite:

```ts
import { StateMaintenance, SQLiteStore } from 'yuzuha';
const store = new SQLiteStore('./bot.sqlite');
const maintenance = new StateMaintenance(store);
const stats = await maintenance.stats();
let cursor: string | null = null;
do {
  const batch = await maintenance.cleanupExpired({ limit: 100, cursor });
  cursor = batch.cursor;
} while (cursor !== null);
const backup = await maintenance.backup();
const preview = await maintenance.restore(backup, { policy: 'replace' });
// Confirme a aplicação somente depois de revisar preview.
await maintenance.restore(backup, { policy: 'replace', dryRun: false });
await store.close();
```

Statistics include live and expired variables, orphaned TTL metadata,
cases, paused and active tasks, history, and the byte count of compact
UTF-8 JSON. `jsonBytes` does not represent the physical size of SQLite,
the WAL, or the formatted file.

Each cleanup call examines up to `limit` TTL entries (1–10000, default 100),
deletes expired values and orphaned metadata, and returns `scanned`,
`removed`, `orphanExpirationsRemoved`, and `cursor`. The cursor is the last
key examined in lexicographic order. Pass it back unchanged, even if it is
an empty string. `null` marks the end of the pass. Keys inserted before a
cursor that has already advanced, and values that expire after the pass,
require a new pass. The number of mutations and entries examined is bounded.
`MemoryStore` and `JsonStore` use COW snapshots and incremental validation
of changed keys, whereas `SQLiteStore` still loads and serializes the
full state. Cleanup still sorts the available TTL keys in all stores.
It is not backed by a SQL index or a constant-time operation.

In `Yuzuha`, `bot.sweepVariables()` reuses `StateMaintenance.cleanupExpired`
and keeps the cursor between calls, using `sweepBatch` (1–10000, default 500).
When `options.variables` is not `false` and `sweepIntervalMs` is not `false`,
`bot.login()` starts a periodic timer via `options.timers` that calls
`sweepVariables()` every `sweepIntervalMs` (100–86400000 ms, default 60000 ms),
forwards failures to `onError`, and stops the timer and any ongoing sweep
on `destroy()` or a failed `login()`. The `Yuzuha` constructor starts no
background timers, keeping offline tests deterministic.

The backup is a JSON data object with `{ format: "yuzuha-state", version: 1, createdAt,
state }` that preserves variables, TTLs, cases, tasks, and history.
`createdAt` is in ISO UTC format, and expiration times remain absolute
timestamps: restoring an old backup does not reset expiration times.
The API returns an isolated object; the caller or CLI handles serialization
and file writing.

`restore` requires a policy and uses `dryRun: true` by default. A dry run
validates the data and calculates before-and-after statistics without
committing a transaction. `dryRun: false` validates the destination again
inside the transaction and commits only if the state and return value are
valid. An unknown schema or envelope, duplicate task or history IDs,
conflicts, or corrupt data cause the entire operation to be rejected.
The destination is not erased to work around corruption.

- `replace`: replaces all state with the backup.
- `merge`: variables from the backup take precedence; a persistent value
  removes the previous TTL. Cases keep their IDs and require an identical
  common prefix per server. Tasks and history are merged by ID, and
  different contents for the same ID are rejected. Unrelated fields in
  the destination are preserved.

Backup and restore both require a snapshot with no tasks that have an
active `runningAt`/`claimID`. Restore also requires a destination with no
active runs. Stop and drain the schedulers before restoring. The
transaction check protects existing claims, but does not replace stopping
all writer processes, which could otherwise start more work after the
restore. JSON still allows only one writer instance. The backup includes
command inputs and bot data, so guard it as carefully as the original
store.

Transactions copy immutable primitives directly and avoid a redundant copy
of the `update` result. Objects remain isolated in inputs, return values,
and snapshots. Rollback, TTL, and rejection of asynchronous callbacks are
preserved. A warmed-up local microbenchmark of two numeric updates per
transaction (5000 operations, 11 samples, Node 26.8.2) measured an increase
in median throughput from 50858.7 to 59746.7 operations/s. This is a local
measurement for that scenario, not a promise of gains for other payloads,
machines, or persistent stores.

## Queries by prefix and cursor

```ts
const page = await ctx.data.guild.query({ prefix: 'ticket:', limit: 25 });
const next = page.nextCursor === null ? null : await ctx.data.guild.query({
  prefix: 'ticket:', limit: 25, after: page.nextCursor,
});
```

Each entry has `name`, `value`, and `ttlMs`. A value of -1 means it is
persistent; positive values indicate the time remaining at the moment of
the query. Expired entries are omitted. `limit` defaults to 50 and accepts
integers from 1 to 100. `prefix` and `after` accept up to 128 characters.
The prefix is literal, including `%` and `_`. Names use ordinal UTF-16
order, like `Array.sort()` without a callback. The cursor is exclusive,
and the last page returns `nextCursor: null`.

```text
$setGuildVar[ticket:001;aberto]
$reply[$jsonEncode[$queryVars[guild;$object[prefix;ticket:;limit;25]]]]
```

Supported scopes: `guild` requires a server, `user` queries the current
author, and `global` queries global variables. `ctx.data.userFor(id).query()`
uses the same access rules as `userFor`. Results are isolated copies.
Each page is a separate snapshot: deletions or insertions between queries
can change later pages, and the cursor does not freeze the entire database.

In SQLite (schema v3), `yuzuha_variables` is the primary source, with
`(scope, subject, name_key)` as the primary key using hexadecimal UTF-16
(`WITHOUT ROWID`). Unscoped keys and orphaned expirations are stored in
`yuzuha_raw_variables`. Both `readVariable` and `queryVariables` query
these tables directly, with TTL filtering (`expires_at IS NULL OR expires_at > ?`)
in SQL and cached `StatementSync` objects. They do not load the full state
or maintain a derived index table or trigger. Writes in `update()` and
transaction rollbacks update the normalized table atomically in the same
transaction.

Memory, JSON, and custom stores without `queryVariables` scan and sort
the snapshot. The `readVariable`, `queryVariables`, `claimDueSchedules`,
and `recoverSchedules` methods on `Store` are optional. Implementations
must preserve TTLs, ordering, scopes, limits, isolation of returned
values, and concurrency guarantees.

## Typed per-server settings (`GuildSettings` and `guildPrefix`)

`GuildSettings<T>` wraps per-server JSON settings on any `Store`
(`MemoryStore`, `JsonStore`, `SQLiteStore`) and combines point lookups via
`store.readVariable`, an in-memory LRU+TTL cache, merging with `defaults`,
atomic partial updates (`patch`), and synchronous validation:

```ts
import { GuildSettings, guildPrefix, SQLiteStore, Yuzuha } from 'yuzuha';

const store = new SQLiteStore('./bot.sqlite');
let bot: Yuzuha;

const settings = new GuildSettings({
  store,
  defaults: {
    prefix: '!',
    modLogChannel: null as string | null,
    maxWarnings: 3,
  },
  namespace: 'settings',
  maxCacheEntries: 1_000,
  ttlMs: 300_000,
  validate(candidate) {
    if (!candidate.prefix || /\s/.test(candidate.prefix)) return 'Prefixo inválido.';
    if (candidate.maxWarnings < 1 || candidate.maxWarnings > 20) return false;
  },
  onChange(guildID) {
    bot?.invalidatePrefix(guildID);
  },
});

bot = new Yuzuha({
  store,
  prefix: guildPrefix(settings, '!'),
  prefixCache: { ttlMs: 300_000, max: 5_000 },
});
```

`GuildSettingsOptions<T>` options (validated with `ConfigError` code
`GUILD_SETTINGS_OPTIONS`):

- `store`: a `Store` instance.
- `defaults`: a plain JSON object cloned at construction and merged as the
  baseline on every read, so new default keys can be added without
  migrating existing records.
- `namespace` (default `'settings'`): forms the dedicated key
  `guild:<guildID>:__settings__:<namespace>`, isolated from
  `ctx.data.guild.query()` queries.
- `maxCacheEntries` (default `1_000`) and `ttlMs` (default `300_000` ms):
  control the epoch-protected LRU+TTL cache. Setting either to `0` disables
  the cache.
- `now`: an optional clock shared by the cache and `store.readVariable`.
- `validate(candidate)`: a synchronous function run inside the transaction
  before committing `set` or `patch`. Returning `false` or a `string`
  message, or throwing an exception, aborts the write with
  `YuzuhaError('GUILD_SETTINGS_INVALID', ...)` without changing the store or
  cache.
- `onChange(guildID, next)`: called after `set`, `patch`, or `reset` commits,
  with a frozen `next` (`Readonly<T>`).

`GuildSettings<T>` methods:

| Method | Behavior |
|---|---|
| `get(guildID)` | Returns an isolated copy that merges `defaults` with persisted settings via `store.readVariable` (or `store.read`) and populates the LRU+TTL cache |
| `set(guildID, value)` | Validates and writes the server's full settings, updates the cache, and triggers `onChange` |
| `patch(guildID, partial)` | Applies an **atomic** partial update inside `store.update`, preventing concurrent writes from dropping fields |
| `reset(guildID)` | Removes the server's custom key, restores `defaults`, updates the cache, and triggers `onChange` |
| `invalidate(guildID?)` | Discards the cache entry for a specific server or clears the whole cache if omitted |

`guildPrefix(settings, fallback = '!')` adapts `GuildSettings` directly to
`YuzuhaOptions.prefix`. For direct messages (`!message.guildID`), it returns
`fallback` synchronously without touching the store. On a server, it reads
`(await settings.get(message.guildID)).prefix ?? fallback`. With
`onChange: guildID => bot.invalidatePrefix(guildID)` wired up, changes
made with `set`, `patch`, or `reset` take effect on the next command in
that server.
