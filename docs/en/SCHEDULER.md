# Scheduled tasks

`ctx.scheduler` and `bot.scheduler` share the same service. Tasks retain their
original author and server. Script functions can only edit, cancel, and rerun
tasks belonging to the current author on the same server. Scheduled commands
go through guards and permission checks again when they run.

## Cron and time zones

```ts
await ctx.scheduler.addCron({
  guildID: ctx.guildID,
  channelID: ctx.message.channelID,
  authorID: ctx.authorID,
  command: 'resumo',
  input: '',
  expression: '0 18 * * 1-5',
  timezone: 'America/Bahia',
  missedRun: 'run-once',
});
```

```text
$scheduleCron[0 18 * * 1-5;America/Bahia;resumo;;$object[missedRun;skip]]
```

The five fields are minute (0–59), hour (0–23), day of the month (1–31), month
(1–12), and day of the week (0–7, with Sunday as 0 or 7). You can use `*`, lists
(`1,3,5`), ranges (`1-5`), and steps (`*/15`, `10-50/10`). Month and day names,
seconds, `@daily`, `L`, `W`, `#`, and JavaScript code are not part of the syntax.

When day of the month and day of the week are both restricted, only one needs
to match. If either field starts with `*`, both must match. The scheduler
rejects expressions with no possible dates, unknown time zones, and cron
combined with `interval` before saving. It looks up to eight years ahead for
the next occurrence. If none falls in that window, it returns `CRON_UNREACHABLE`.
If this happens after a handler succeeds, the task ends with that code in its
history and the handler is not retried automatically.

The time zone must be an IANA name recognized by Node's `Intl`, such as
`America/Bahia`, `America/New_York`, or `UTC`. Offsets such as `+03:00` are
rejected. Local minutes skipped during a daylight saving time transition do
not run. Minutes that occur twice when clocks go back yield two occurrences
at distinct UTC instants. Updates to Node's time zone database can change
future occurrences. The `after` field of `addCron` sets an explicit, exclusive
reference time in milliseconds. It defaults to the current clock time.

## Missed runs and editing

`missedRun: 'run-once'`, the default for `addCron`, runs an overdue task once
and advances to the first occurrence after it finishes. `'skip'` discards
occurrences from minutes that have already ended, but an occurrence in the
current minute can still run. After extended downtime, the scheduler does
not replay every missed occurrence. `skip` does not discard retries of
operational failures.

`edit(id, { cron, timezone, missedRun, ...retry }, access?)` updates an idle
task. Changing the expression or time zone recalculates the due time from
the current clock unless `due` is specified explicitly. `cron: null` removes
the cron expression, time zone, and policy. `interval: null` removes the
interval. To switch from an interval to cron, remove the interval in the same
edit. Pausing and resuming preserve the policy, and resuming can take an
explicit due time. A task with an active claim cannot be edited, paused, or
resumed.

## Concurrency and retries

```ts
import { MemoryLock, Scheduler } from 'yuzuha';

const scheduler = new Scheduler(store, execute, {
  concurrency: 4,
  globalConcurrency: 8,
  lock: new MemoryLock(),
  leaseMs: 300_000,
  heartbeatMs: 100_000,
  pollMs: 30_000,
});
```

`concurrency` limits simultaneous handlers in this instance to a value from
1 to 128, defaulting to 1. Overlapping ticks share the run already in progress;
a later tick queries the tasks again. Each worker claims its task in a
transaction immediately before running it. Instances that share a
transactional store cannot claim the same task at the same time. Use SQLite
for concurrent processes; JSON stores require a single writer process.

To coordinate claims across processes with a distributed lock (for example,
Redis or another external backend), inject `lock` (`Lock`) into
`SchedulerOptions` or `YuzuhaOptions`:

- Before claiming the task in the store, the worker calls
  ``lock.acquire(`schedule:${task.id}`, leaseMs)``. If it returns `null`,
  another instance holds the lock, so the worker skips the task without
  writing to the store.
- While the task runs, the heartbeat calls `lease.renew?.(leaseMs)` before
  updating `runningAt`. If `renew` returns `false`, the execution signal is
  aborted immediately.
- After completion or retry is persisted, or if the claim is rejected,
  interrupted by `stop()`, or fails, `lease.release()` runs in `finally`.
- `recover()` also acquires `schedule:<taskID>` before clearing an orphaned
  claim and releases the lock when it finishes. This prevents recovery from
  taking a task whose lease is still active in another process.
- `MemoryLock` implements `Lock` in memory for development and tests. It
  provides TTL via `now`, per-key mutual exclusion, and token validation in
  `release`/`renew`. Invalid lock options or objects throw `ConfigError` with
  code `LOCK_OPTIONS`. See also [FRAMEWORK.md](FRAMEWORK.md).

`globalConcurrency` limits the number of active claims in the shared store to
a value from 1 to 128. It is unset by default, so only the local limit applies.
Every process that uses the store must configure the same limit and lease
timings. Counting and claiming take place in the same SQLite transaction;
JSON remains a single-writer store. If no slot is available, the candidate
waits for another tick. Orphaned claims occupy slots until `recover()` runs;
`start()` already calls recovery. In this mode, canceling a running task
returns `SCHEDULE_RUNNING` and keeps the slot occupied until the handler
finishes. Handlers must cooperate with cancellation. Recovering a lease after
a failure does not guarantee exactly-once execution.

`priority` is an integer from -1000 to 1000, defaults to 0, and is stored on
the task. Among due tasks, higher values come first. Ties go to the earliest
due time, then to insertion order. This order applies to selection within a
tick and does not interrupt active handlers. A steady stream of high-priority
tasks can delay lower-priority ones. `add`, `addCron`, `edit`, and the script
function options accept this field.

The retry policy accepts `maxAttempts` (1–100, default 5), `retryDelayMs`
(1–604800000, default 30000), `retryBackoff` (1–10, default 1), and
`retryJitter` (0–1, default 0). A jitter of 0.25 varies the calculated delay
between 75% and 125%; the result stays between 1 ms and seven days. The
`random` scheduler option lets tests supply a deterministic source of numbers
between 0 and 1. The `schedule`, `scheduleEvery`, and `scheduleCron` functions
accept the same policy.

Guards, partial moderation failures, and commands that have already produced
moderation effects end without a retry. The history records successes,
retries, and failures with stable codes. Use `history`, `failed`, and `retry`
to inspect and manually rerun eligible operational failures. The default limit
is 1000 records.

## Shutdown and recovery

`start(intervalMs?)` runs an initial cycle and schedules a single timer for
the next known due time, capped by `pollMs` (1–3600000 ms, default 30000 ms)
or the `intervalMs` passed to `start`. Local changes (`add`, `addCron`,
`retry`, `edit`, `pause`, `resume`, `cancel`, and task completion) reset the
timer instead of scanning at a fixed 1 s interval. `timers`
(`setTimeout`/`clearTimeout`) accepts deterministic clocks such as
`FakeTimers`, and the bot injects its own `timers` into the default scheduler.

The heartbeat renews the claim while the handler runs. `stop()` clears the
pending timer, aborts active handlers' signals, and stops new claims.
`drain()` waits for cycles, handlers, and finalization to be persisted.
Handlers must respect cooperative cancellation. The bot lifecycle coordinates
these operations during `destroy()`.

Another instance can recover an expired claim. This does not guarantee
exactly-once execution after a crash between the remote call and the local
commit: commands with external effects must be idempotent. Store failures
during automatic operations are reported to `onError` and through scheduler
events; they are not silently dropped.

See also [storage](STORAGE.md), [observability](OBSERVABILITY.md), and the
[function reference](functions/FUNCTIONS.md).
