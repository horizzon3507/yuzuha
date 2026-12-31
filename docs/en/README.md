# Yuzuha documentation

This documentation covers Yuzuha 0.9.1 in JavaScript ESM and TypeScript for
Node >=22.13. The package uses `@fluxerjs/core` 3.5.0.

JS/TS is the primary way to use the library. Function mode (`$...`) is optional
and available in `yuzuha/functions`. The quickstart covers installing from npm
and using a local copy. The test and validation examples do not connect to Fluxer.

## Choose where to start

| Goal | Recommended path |
|---|---|
| Create your first bot | [Install Yuzuha and scaffold a project](QUICKSTART.md), then [create and test the `!hello` command](tutorials/FIRST-COMMAND.md) |
| Build with the native API | Learn about [commands, events, and plugins in JS/TS](NATIVE.md) and consult the [public API contracts](API.md) |
| Write commands in function mode | [Create your first script](tutorials/FUNCTION-MODE.md) and consult the [syntax and evaluation rules](functions/LANGUAGE.md) |
| Look up reference material | Use the [public API reference](API.md), [function catalog](functions/FUNCTIONS.md), and [CLI reference](CLI.md) |

## Develop and integrate

| Topic | Coverage |
|---|---|
| [Native JS/TS guide](NATIVE.md) | Inferred arguments, context, moderation, data, events, and plugins |
| [Framework](FRAMEWORK.md) | Command registration, context, plugins, middleware, and function mode |
| [Public API](API.md) | Entry points, options, methods, contracts, and errors |
| [Function mode](functions/LANGUAGE.md) | Script syntax, functions, scope, and limits |
| [Function reference](functions/FUNCTIONS.md) | Signatures generated from the runtime registry |
| [Function gaps](functions/FUNCTION-GAPS.md) | Audited inventory, proposed wrappers, and coverage limits |
| [Counter and scoped data](tutorials/DATA.md) | Atomic increments, reads, writes, TTL, and choosing a store |
| [State and execution](STORAGE.md) | JSON/SQLite, transactions, shutdown, limits, and partial failures |
| [Script events](EVENTS.md) | Payloads, context, guards, and lifecycle |
| [Scheduling](SCHEDULER.md) | Cron, time zones, concurrency, delays, and retries |
| [HTTP](HTTP.md) | Streaming, multipart, cancellation, and per-command policies |
| [Canvas](CANVAS.md) | Optional card composition, fonts, images, and sending attachments |
| [Music and voice](MUSIC.md) | Lavalink v4, a plugin and audio bridge for Fluxer, queues, and recovery |
| [Logs, correlation, and metrics](OBSERVABILITY.md) | Structured events, `MetricsSink`, `yuzuha/metrics`, and privacy |
| [Coverage](PARITY.md) | SDK access, function mode contracts, and limits |
| [Fluxer API](FLUXER-API.md) | Typed HTTP calls, polls, soundboard and stages |
| [Parity matrix](PARITY-MATRIX.md) | Automatically generated status for each SDK 3.5.0 export and member |
| [Embeds and messages](EMBEDS.md) | Model, functions, limits, mentions, and reading embeds |

## Test and troubleshoot

| Topic | Coverage |
|---|---|
| [Testing a command](tutorials/TESTING.md) | Offline fixture, replies, guards, clocks, and external services |
| [Package testing and validation](TESTING.md) | Mocks, consumers, and reproducing the test suite |
| [CLI and offline scenarios](CLI.md) | Validation, development, troubleshooting, and scenarios without logging in |
| [Common problems](TROUBLESHOOTING.md) | Syntax, tokens, state, and reloading |

## Use the project tools

| Topic | Coverage |
|---|---|
| [Editor and catalogs](EDITOR.md) | Editor diagnostics and function metadata |
| [Reproducible benchmarks](BENCHMARKS.md) | Measurements and comparisons with reproducible procedures |
| [Repository layout](REPOSITORY.md) | Installation, directories, and package inspection |
| [Architecture](ARCHITECTURE.md) | Layers, entry points, and message flow |
| [Plan](PLAN.md) | Goals, decisions, and acceptance criteria |
| [Validation](VALIDATION.md) | Results from checks and offline limitations |
| [Contributing](../../CONTRIBUTING.md) | Where to change code and which checks to run |
| [Versioning](VERSIONING.md) | SemVer, Hory, and the local procedure |
| [Changelog](CHANGELOG.md) | History by version |

The examples use public imports from `yuzuha`, `yuzuha/functions`, `yuzuha/sdk`,
and `yuzuha/testing`. Paths in `src/` explain the implementation and are not
additional package subpaths.

See also the guides to [loops, regex, and decimals](functions/LANGUAGE-EXTENSIONS.md),
[image transformations and attachment streams](IMAGES.md), and
[integrations and sharding](INTEGRATIONS.md).

See [BOT-BASES.md](BOT-BASES.md) for the seven JS/TS CLI templates and their commands and tests.
