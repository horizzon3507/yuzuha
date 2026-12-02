# Logs, correlation, and metrics

`onLog`, `logger`, and `metrics` are optional. Yuzuha delivers structured events
and operational observations to the adapters configured for the bot. It does
not send data to external services or set up global state.

```ts
import { createConsoleLogger, Yuzuha } from 'yuzuha';

const bot = new Yuzuha({
  logger: createConsoleLogger({ level: 'info' }),
  onLog(record) { console.log(JSON.stringify(record)); },
});
```

## Structured logger (`logger`)

`YuzuhaOptions.logger` accepts a Pino-compatible `YuzuhaLogger` (`info`, `warn`,
and `error` are required; `debug` and `child` are optional) or `false`. Invalid
options throw a `YuzuhaError` with code `LOGGER_OPTIONS`.

`createConsoleLogger({ level? })` creates a default implementation backed by
`console` (`'debug' | 'info' | 'warn' | 'error'`, default `'info'`). It respects
the minimum level and propagates bindings through `child(bindings)`.

The framework forwards log events to `logger` using `(campos, evento)` (fields,
event) at the following levels:

| Level | Events |
|---|---|
| `debug` | `command.start`, `command.finish`, `event.start`, `event.finish`, `sdk.debug` |
| `info` | `schedule.start`, `schedule.finish`, `gateway.ready`, `gateway.resumed`, `gateway.shard_ready`, `gateway.shard_resumed` |
| `warn` | `transport.retry`, `message.ttl_failed`, `authorization.disabled`, `dispatch.dropped`, `rate_limit.evicted`, `shutdown.timeout`, `gateway.shard_reconnecting`, `gateway.shard_disconnect`, `gateway.sharding_required`, `sdk.warn` |
| `error` | `error`, `schedule.error` |

If `logger.debug` is omitted, `debug` events are silently ignored. Exceptions
thrown by `logger` methods are contained and do not affect command outcomes.

If `onError` is not configured, reported failures call
`logger.error({ code, source, trigger?, executionID?, command?, err }, '[yuzuha]')`.
With `logger: false`, the `console.error` fallback and the CLI's lifecycle and
reload messages are silenced. With `logger: undefined`, the previous behavior
using `console` is preserved.

## Events and fields

Each log record has an ISO `timestamp` and an `event`:

| Event | Event-specific fields |
|---|---|
| `command.start` | `executionID`, `command` |
| `command.finish` | Same fields, plus `outcome` and `durationMs` |
| `event.start` | `executionID`, `command` in the form `event:name` |
| `event.finish` | Same fields, plus `outcome` and `durationMs` |
| `error` | `errorCode`, `source`, `trigger?`, `executionID?`, `command?` |
| `transport.retry` | `attempt`, `delayMs?`, `executionID?` |
| `message.ttl_failed` | `messageID`, `channelID`, `executionID?`, `errorCode?` |
| `authorization.disabled` | No extra fields |
| `dispatch.dropped` | `reason`, `guildID?`, `channelID?` |
| `rate_limit.evicted` | No extra fields |
| `shutdown.timeout` | `pending?`, the number of executions still active at the deadline |
| `schedule.start` | `scheduleID`, the claim's `executionID` |
| `schedule.finish` | Same fields, plus `status`, `durationMs`, `retryable`, and `errorCode?` |
| `schedule.error` | `errorCode` for the maintenance failure |
| `gateway.ready` | `executionID` |
| `gateway.resumed` | `executionID` |
| `gateway.shard_ready` | `shardID`, `executionID` |
| `gateway.shard_resumed` | `shardID`, `executionID` |
| `gateway.shard_reconnecting` | `shardID`, `executionID` |
| `gateway.shard_disconnect` | `shardID`, `closeCode`, `executionID` |
| `gateway.sharding_required` | `shardID`, `numShards`, `executionID` |
| `sdk.warn` | `message`, `executionID` |
| `sdk.debug` | `message`, `executionID` (only with `gatewayLogs: { debug: true }`) |

## Gateway and shard lifecycle (`gatewayLogs`)

By default, informational and reconnection events from the gateway are not
logged through `onLog` or `logger`. Set `gatewayLogs: true` or
`gatewayLogs: { debug?: boolean }` (`GatewayLogOptions`) in `YuzuhaOptions`
to forward the client's `Ready`, `Resumed`, `ShardReady`, `ShardResumed`,
`ShardReconnecting`, `ShardDisconnect`, `ShardingRequired`, and `'warn'` events.
Invalid options throw a `ConfigError` with code `GATEWAY_LOG_OPTIONS`.

```ts
const bot = new Yuzuha({
  logger: createConsoleLogger({ level: 'debug' }),
  gatewayLogs: { debug: true },
});
```

`Events.Debug` events (`sdk.debug`) get a listener only when `debug: true` is
explicitly enabled in `gatewayLogs`. Each emission creates its own `executionID`,
with `source: 'gateway'` and `event` set to the SDK event name in
`currentExecution()`. Both `destroy()` and a failed `login()` drain in-flight
log handling and remove all listeners the bot attached, while preserving the
caller's listeners on an injected `Client`. Calling `login()` again reattaches
listeners without duplicating them.

## Implicit correlation (`currentExecution`)

The framework propagates a frozen `ExecutionStore` through asynchronous calls
(`await`) via `AsyncLocalStorage`. Helper services can read the context without
receiving `ctx`:

```ts
import { currentExecution } from 'yuzuha';

function registrarOperacao() {
  const exec = currentExecution();
  // { executionID, source: 'command' | 'event' | 'gateway' | 'scheduler', ... }
  return exec?.executionID;
}
```

| Field | Description |
|---|---|
| `executionID` | Same value as `ctx.executionID` (or the scheduler claim's ID) |
| `source` | `'command'`, `'event'`, `'gateway'`, or `'scheduler'` |
| `command` | Resolved command or subcommand name, when applicable |
| `event` | Event name in `bot.on`, `contextEvent`, `scriptEvent`, and `gatewayLogs` |
| `guildID`, `channelID`, `userID` | Execution identifiers, when present |

Outside a bot execution, `currentExecution()` returns `undefined`. Failures
reported without `ctx` and `transport.retry` events automatically inherit the
current `executionID`. The scope also records which bot owns the execution:
`botA.destroy()` called inside a `botA` handler returns immediately to avoid
deadlock, while `botB.destroy()` called from the same handler waits for `botB`
to drain its work.

`ctx.executionID` remains available directly on the context. A scheduled
execution shares its claim ID with the dispatch, linking task and command events.
A command outcome can be `success`, `guarded`, or `error`. Ignored messages do
not create a context or emit command events.

Automatically logged fields for commands, events, and errors do not contain
message content, arguments, headers, tokens, stack traces, or error messages.
When `gatewayLogs` is enabled, `sdk.warn` and `sdk.debug` forward the `message`
text emitted by the SDK. Known errors use a code; all others use
`UNEXPECTED_ERROR`. The scheduler's persisted history contains the original
task, including `input`, and needs the same protection as the store.

`onError(error, ctx, info)` remains available for diagnostics with the original
cause. Bot code decides which parts of the object to log. The third parameter,
`info` (`ErrorReportInfo`), is frozen and contains `source`
(`'command' | 'event' | 'gateway' | 'scheduler' | 'hook'`), plus `event?`,
`ctx?`, and `executionID?` when available. Signatures with one or two parameters
remain compatible. In `error` log records, `source` identifies where the error
originated, and `trigger?` contains the triggering event's name, such as
`'error'`, `'shardError'`, `'messageCreate'`, or the registered event. Native
events may not have a command context. `onCommand(ctx, outcome)` keeps its
existing contract. Script events and `contextEvent` pass an `EventContext` to
`onError`, including `ctx.event`, but do not call `onCommand`. Automatic logs
do not include the event payload. See [Events](EVENTS.md).

Callbacks are trusted and awaited. An `onLog` failure only logs
`LOG_HANDLER_FAILED` to stderr; it does not change the command outcome. Hooks
can request `bot.destroy()`. The request returns immediately within the hook,
and shutdown drains the work after the hook returns. Avoid slow I/O here if
command latency matters to your bot.

## Operational metrics (`MetricsSink` and `yuzuha/metrics`)

`YuzuhaOptions.metrics` accepts any object compatible with the `MetricsSink`
port (re-exported by `yuzuha` and `yuzuha/metrics`). Invalid options throw a
`ConfigError` with code `METRICS_OPTIONS`. Synchronous exceptions or rejected
promises from a custom `MetricsSink` are contained and never bring down
commands, events, or the scheduler.

| `MetricsSink` method | Observed fields |
|---|---|
| `onCommand?(event)` | `{ command, outcome: 'success' \| 'guarded' \| 'error', durationMs }` |
| `onDispatchDropped?(event)` | `{ reason: 'concurrency', guildID? }` |
| `onError?(event)` | `{ source: 'command' \| 'event' \| 'gateway' \| 'scheduler' \| 'hook', code }` |
| `onTransportRetry?(event)` | `{ attempt, delayMs }` |
| `onSchedule?(event)` | `{ outcome: 'completed' \| 'failed' \| 'cancelled', durationMs? }` |
| `onActiveExecutions?(activeExecutions)` | Non-negative integer with the current number of active executions |

The `yuzuha/metrics` subpath provides `PrometheusMetrics` and
`createPrometheusMetrics` without external dependencies:

```ts
import { Yuzuha } from 'yuzuha';
import { createPrometheusMetrics } from 'yuzuha/metrics';

const metrics = createPrometheusMetrics({
  prefix: 'yuzuha',
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000],
});

const bot = new Yuzuha({ metrics });

// Em um endpoint HTTP de raspagem:
// Content-Type: metrics.contentType ('text/plain; version=0.0.4; charset=utf-8')
const exposition = metrics.render();
```

`PrometheusMetricsOptions` accepts `prefix` (default `'yuzuha'`), `buckets` in
milliseconds (strictly increasing, positive, and finite), and `maxSeries`
(default `10_000`, which caps cardinality per family). Label values escape
`\\`, `\n`, and `"` according to the Prometheus text exposition format `0.0.4`.
`metrics.reset()` resets counters, histograms, and gauges in tests.

Series emitted with the default `yuzuha` prefix:

- `yuzuha_commands_total{command,outcome}` and `yuzuha_command_duration_milliseconds`
- `yuzuha_dispatch_dropped_total{reason,guild_id?}`
- `yuzuha_errors_total{source,code}`
- `yuzuha_transport_retries_total{attempt}` and `yuzuha_transport_retry_delay_milliseconds_total`
- `yuzuha_scheduler_executions_total{outcome}` and `yuzuha_scheduler_duration_milliseconds`
- `yuzuha_active_executions`

## Health check (`bot.health()` and `startHealthServer`)

`bot.health()` returns a frozen `HealthReport` without performing network I/O:

```ts
import { startHealthServer, Yuzuha } from 'yuzuha';
import { createPrometheusMetrics } from 'yuzuha/metrics';

const metrics = createPrometheusMetrics();
const bot = new Yuzuha({ metrics });
const health = await startHealthServer(bot, {
  port: 8080,
  host: '127.0.0.1',
  metrics,
});

console.log(bot.health());
// { status: 'starting', ready: false, closing: false, uptimeMs: null, activeExecutions: 0, schedulerRunning: false, timestamp: ... }

// No encerramento:
await bot.destroy();
await health.close();
```

`HealthReport` fields:

| Field | Description |
|---|---|
| `status` | `'starting'` before `Ready`, `'ok'` when connected and ready, `'closed'` once `destroy()` starts |
| `ready` | `true` only when the client is ready and the bot is not shutting down |
| `closing` | `true` after `destroy()` starts |
| `uptimeMs` | Uptime in ms when `status === 'ok'`, or `null` in other states |
| `activeExecutions` | Current number of commands, events, and sweeps in progress |
| `schedulerRunning` | `true` while the automatic `Scheduler` loop is running |
| `timestamp` | Time in ms according to `options.now ?? Date.now` |

`startHealthServer(bot, options?)` starts a `node:http` server bound to
`127.0.0.1` by default (`port` is an integer in `0..65535`, and `path` defaults
to `'/health'` and also accepts `'/healthz'`). Invalid options throw a
`ConfigError` with code `HEALTH_OPTIONS`.

- `GET` and `HEAD` on `/health` or `/healthz` return `200` with
  `application/json; charset=utf-8` when `status === 'ok'`, or `503` when
  `'starting'` or `'closed'`.
- `GET` and `HEAD` on `/metrics` (only when `options.metrics` is supplied)
  return `200` with `metrics.render()` and `metrics.contentType` (default
  `text/plain; version=0.0.4; charset=utf-8`).
- Other HTTP methods return `405` (`Allow: GET, HEAD`); other routes return `404`.
- In the CLI, `yuzuha run --health-port <porta>` and `yuzuha dev --health-port <porta>`
  start the server, automatically expose `/metrics` (if `bot.options.metrics`
  exposes `render()`), and reliably shut it down on signals or failures. See [CLI.md](CLI.md).
