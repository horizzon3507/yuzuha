# Architecture

Yuzuha runs inside the bot process. The core coordinates
messages and services; function mode is an optional adapter loaded on
demand. There is no standalone HTTP server or remote Yuzuha service.

## Module map

The library lives at the repository root. The paths below are relative
to that root; guides live in `docs/` and compiled output in `dist/`.

```text
src/
  domain/                  Types and rules for values, messages, moderation, and state
  ports/                   Store, Transport, RateLimiter, Lock, native resources, and SDK access contracts
    resources/             Contracts by area: users, roles, channels, messages...
  services/                Authorization, moderation, cases, variables, scheduler, HTTP, and music
  commands/                Definitions, builders, typed arguments, and context
  functions/               Function mode: AST, parser, registry, evaluation, and limits
    runtime/               Evaluator, parser, registry, limits, values, and regex
    builtins/              Functions by category
  canvas/                  Card builder facade (yuzuha/canvas/card)
  framework/               Bot, events, registry, loading, routing, limits, and middleware
  infrastructure/
    fluxer/                Messages, payloads, transport, and real SDK resources
    storage/               State, queue, paths, memory, JSON, and SQLite
    lavalink/              REST/WebSocket v4, limits, cache, and protocol validation
    canvas/                Child-process renderer and @napi-rs/canvas peer loader
  cli/                     Arguments, config, scaffold, execution, and watcher
  shared/                  Error classes
  index.ts                 Public native API (yuzuha)
  functions.ts             Public function mode API (yuzuha/functions)
  canvas.ts                napi-compatible peer facade (yuzuha/canvas)
  sdk.ts                   SDK re-export (yuzuha/sdk)
  testing.ts               Test transport, messages, and resources (yuzuha/testing)
  tooling.ts               Editor helpers, diagnostics, and catalogs (yuzuha/tooling)
  music.ts                 Lavalink, queues, and native voice bridge (yuzuha/music)
  tooling/                 Textual analysis for editors, without function execution
```

You import through the package's public exports; the native root does not
export the parser or runtime. The framework depends on the language only through the
`ScriptEngine` port (`src/ports/script-engine.ts`), satisfied by `Runtime` and
installed via `engine: functions()` or `bot.useEngine(...)` — this inversion prevents
`src/index.ts` from loading function mode or the canvas peer.

## Responsibilities and dependencies

| Area | Responsibility | Must not concentrate |
|---|---|---|
| `domain` | Pure data and rules, permissions, and conversions | Networking, filesystem, CLI |
| `ports` | Interfaces required by services | SDK or disk implementations |
| `services` | Authorization, moderation actions, and case persistence | Parser, watcher, or Fluxer.js details |
| `commands` | Description, argument conversion, and context facade | Reimplemented transactions or hierarchy |
| `functions` | Compiling and executing the language | Instantiating a client or choosing a store |
| `framework` | Composing runtime, registry, dispatch, and lifecycle | Implementing REST operations |
| `infrastructure` | Translating contracts to the SDK and disk | Choosing product commands |
| `cli` | Configuration, scaffolding, and development process | Duplicating moderation rules |

`AuthorizationService` queries members and verifies permissions and hierarchy.
`ModerationService` validates the action, calls the transport, and requests case recording.
`CaseService` numbers and queries cases. `VariableService` resolves scopes and
uses the store. `CommandContext` exposes these operations through the API shared by
native commands and script functions.
`NativeModeration` and `ScopedData` provide `ctx.mod` and `ctx.data` on top of those
same services; they do not duplicate authorization or persistence. The
`NativeAccess` contract uses SDK types to expose the client and original message to the context.

`Resources` separates the native operations used by scripts and commands. The
contracts live in `ports/resources/`, the Fluxer implementation in
`infrastructure/fluxer/resources/`, and cross-cutting services (scheduler and HTTP)
in `services/`. `FluxerResources` composes the areas and is injected into
`CommandContext.resources` via `bindAuthorizedResources`. That service
checks author/bot, guild, local permissions, and hierarchy on mutations of
roles, channels, and webhooks. Explicit access to `bot.resources` preserves the direct
port. `mockResources` replaces slices in tests; guards remain active.

`StateMaintenance` handles statistics, TTL cleanup, backups, and restoration
over `Store`, without duplicating rules across each backend. Restoration validates the
snapshot and result before committing the transaction. Cron is a pure rule in
`domain/cron.ts`; the scheduler coordinates claims, heartbeat, workers, and retry
policies. `HttpService.withPolicy` narrows the parent service's policy before
binding the context signal.

`MusicManager` and `MusicPlayer` coordinate queues and controls over `MusicBackend`.
The manager distributes load and bounds recovery per node; the player serializes
controls, correlates events, and confirms queue changes only on the session
that initiated the request. `LavalinkNode` translates this port to v4 REST, events, and
session lifecycle. Search sharing uses a per-call cancellable wait and
a single in-flight request per identifier. `FluxerVoice` implements
`NativeVoice` using the optional SDK, loaded only when joining voice.
`MusicAudioOutput` separates audio publishing from the voice credentials of the
Lavalink protocol. `FluxerLavalinkBridge` implements that port, wiring an incremental
`MusicAudioStream` to the voice SDK. The Java plugin in `bridges/lavalink/` extracts Opus through
the server's public API; the TypeScript core does not depend on Java classes. The core
receives these capabilities by injection; importing `yuzuha` does not load the music
client, `ws` via this integration, or the voice package. See [MUSIC.md](MUSIC.md).

```mermaid
flowchart LR
  CLI[CLI] --> F[Framework]
  F --> C[Commands and context]
  F --> R[Scripting]
  R --> C
  C --> S[Services]
  C --> RS[Resources]
  S --> P[Ports]
  RS --> P
  S --> D[Domain]
  P --> D
  F --> I[Concrete adapters]
  I --> P
  I --> SDK[Fluxer.js]
  I --> FS[JSON or SQLite]
```

The arrows represent code dependencies. At runtime, services call
objects provided by `Store`, `Transport`, `RateLimiter`, and `Lock`; that is why tests use
`MockTransport`, `MemoryStore`, `MemoryRateLimiter`, and `MemoryLock` (or async implementations injected via `rateLimiter` and `lock`) without replacing core rules.

`npm run check:architecture` checks local imports and re-exports, including
paths that pass through compatibility facades. It restricts domain,
ports, services, and functions to their allowed layers and requires that only `canvas.ts` loads the peer loader. It does not verify behavioral
correctness or the contents of external dependencies; that relies on tests.

## Message lifecycle

1. `FluxerTransport` normalizes the message received by the SDK listener.
2. The bot discards bot messages, resolves the prefix and command name, and deduplicates the ID.
3. The registry returns the already-validated command and, when present, the compiled AST.
4. The context prepares guild, permissions, arguments, and cooldown.
5. Checks validate additional conditions; global and local middlewares receive `ctx` and `next`.
6. The command executes `run(ctx)` or the AST through the evaluator.
7. Scripts and JS/TS call the same services for moderation and state.
8. The framework handles guards/errors and invokes result hooks.

Bots, foreign prefixes, and missing commands return `ignored`. A rejected guard
returns `guarded`; operational failures return `error`; a completed execution returns
`success`. These outcomes do not rule out partial effects:
an API may confirm an action before disk persistence fails.

## Script event lifecycle

`scriptEvent` validates and compiles the definition before installing a listener on
`NativeEvents`. `adaptScriptEvent` converts any safe SDK payload into
explicit metadata; `EventContext` preserves absences as `null` and only offers
message helpers when a full message is present. Authorization uses the event
user or a configured `actorID`, without assuming bot authority. Execution
receives a signal, correlation, and the same command runtime; shutdown waits for
tracked handlers. The contract is in [EVENTS.md](EVENTS.md).

## Compilation and evaluation

The parser produces an AST with offsets and source locations. The registry verifies that each function
exists and accepts the given argument count. The evaluator enforces budgets and
memoizes arguments per call. Functions choose which arguments to evaluate,
allowing `$if`, `$and`, `$or`, and `$try` to skip discarded branches.

Functions are grouped into `context`, `flow`, `guards`, `values`, `messages`,
`embeds`, `moderation`, `storage`, `users`, `roles`, `channels`, `collectors`,
`webhooks`, `expressions`, `threads`, `invites`, `language`, `schedule`,
`network`, and `events`. Usage, arity, and description metadata feed
the CLI and the [generated reference](functions/FUNCTIONS.md), avoiding duplicated signatures.

## Registration and reloading

Each operation builds a candidate set and only swaps the registry after
loading and validating all commands. Name and alias collisions invalidate
the entire operation. JS/TS imports can produce side effects on their own:
the atomic swap protects the registry, but does not undo external module effects.

- `command` registers a manual command.
- `load(dir)` replaces the entire set of loaded commands.
- `load(dir, false)` appends a directory.
- `reload(dir)` replaces only the commands originating from that directory.

The registry tracks provenance by resolved directory. The watcher uses `reload` to
preserve commands from `setup` and other directories. When compiling the first command
with `code`, the framework registers the builtins; native bots stay without a parser
and do not register the 336 script builtins.
Plugins prepare functions in a candidate runtime before compiling their commands,
validate native events, and compile `scriptEvents` before applying the batch to
active registries. Commands with `code` and script events activate the builtins
before compilation; the plugin's own functions are already in the candidate runtime.

## Persistence and shutdown

Stores validate the resulting state and clone the callback return value before
committing a transaction. Failure during this preparation writes no data. JSON uses a
per-instance queue and file replacement; SQLite uses transactions across connections.

`destroy` removes its own listeners, stops new dispatches, aborts the cooperative
signals of commands/events, waits for active handlers,
shuts down the client, and closes the store and `MemoryRateLimiter` created by the bot itself.
Injected stores, `rateLimiter`, and `lock` remain owned by the caller. The CLI also closes the config's store.
Repeated external calls await the same operation. A call made from inside
a command, middleware, or hook only requests shutdown and returns,
so the handler can finish without waiting on itself. Any pending login
is cancelled.

`NativeEvents` binds typed SDK callbacks to framework subscriptions.
`on/once/off` and `defineEvent` share this registry. Async handlers are
tracked for draining and their failures are routed to `onError`; callbacks installed
directly on the client remain the consumer's responsibility.

Read [STORAGE.md](STORAGE.md) for state, partial failures, and cooperative timeouts;
[SCHEDULER.md](SCHEDULER.md) for cron and concurrency; and [HTTP.md](HTTP.md) for
streaming, multipart, and per-command policies. The runtime does not isolate JS/TS plugins in a separate process.

## Where to implement a change

| Change | Starting point |
|---|---|
| New script function | `src/functions/builtins/` and generated reference |
| Change language semantics | Parser/evaluator and runtime tests |
| Moderation or authorization rule | `src/services/` and pure rules in `domain/` |
| Argument conversion | `src/commands/arguments.ts` |
| Argument schema and inference | `src/commands/builders.ts` and `typed-arguments.ts` |
| Native events and lifecycle | `src/framework/events.ts` and `bot.ts` |
| Script events | `src/framework/script-events.ts`, `commands/event-context.ts`, and `domain/events.ts` |
| State maintenance and restoration | `src/services/state-maintenance.ts` |
| New persistence backend | Implement `Store` in `infrastructure/storage/` |
| New native resource | Contract in `ports/resources/`, implementation in `infrastructure/fluxer/resources/` |
| Scheduling or HTTP | `src/services/scheduler.ts` and `src/services/http.ts` |
| SDK detail | `src/infrastructure/fluxer/` |
| Reloading, aliases, or dispatch | `src/framework/` |
| New CLI option | `src/cli/arguments.ts` and the corresponding action |

Document the public API in [API.md](API.md), add a test for the
affected behavior, and run the [checks](TESTING.md).
