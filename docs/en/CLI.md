# CLI reference

The CLI ships with the library. After installing the package in a bot project,
use `npx yuzuha` or the scripts from the scaffold. In the library checkout,
build the project and run `node dist/cli.js` from the repository root.

## Commands

| Command | Behavior |
|---|---|
| `yuzuha`, `yuzuha help`, or `yuzuha --help` | Shows help |
| `yuzuha --version` | Shows the version from the manifest |
| `yuzuha init <diretório> [--js \| --ts] [--functions] [--local] [--template nome]` | Creates a project in a new directory; defaults to TS |
| `yuzuha templates [--json]` | Lists bot template names, descriptions, and commands |
| `yuzuha check [config ou diretório] [--json]` | Imports and validates without logging in |
| `yuzuha functions [--json] [--category nome] [--search termo]` | Lists and searches signatures and descriptions |
| `yuzuha functions --catalog [--config arquivo] [--plugins-only]` | Exports JSON metadata |
| `yuzuha lint <arquivo ou diretório> [--json] [--catalog arquivo]` | Diagnoses source text without importing modules |
| `yuzuha test <cenários.json> [--json]` | Checks command and script behavior against expectations using offline mocks |
| `yuzuha data <stats/cleanup/backup/restore> <store> [opções]` | Maintains and backs up state without loading configuration |
| `yuzuha doctor [config] [--json]` | Runs offline checks without displaying the token |
| `yuzuha editor` | Prints the path to the VS Code extension shipped with the package |
| `yuzuha run [config] [--shards <auto\|N>] [--shards-per-process <N>] [--health-port porta] [--health-host host]` | Loads the environment, configuration, and commands, then connects (or supervises shard processes) |
| `yuzuha dev [config] [--health-port porta] [--health-host host]` | Runs with command file reloading |

Unknown or repeated options, extra arguments, and using `--js --ts` together
are errors. `--functions` adds a sample command using `yuzuha/functions`;
the other scaffolded commands are native. `init` does not install dependencies
automatically.

## Configuration discovery

If you do not supply a path, the CLI looks in the current directory in this
order: `yuzuha.config.ts`, `yuzuha.config.js`, `yuzuha.config.mjs`,
`src/index.ts`, `src/index.js`, and `src/index.mjs`. Specify any other name explicitly:

```sh
yuzuha check ./config/bot.ts
yuzuha run ./config/bot.ts
```

The default export can be a configuration object or an instance created by
`bootstrap()`. In `yuzuha.config`, `commands` is resolved relative to the
configuration directory. In `src/index`, `./commands` points to the `commands`
directory at the project root. `setup(bot)` runs before the directory is loaded
and can register plugins, events, and functions used by function mode and
manually registered commands. Commands from the directory are added to those
registered in `setup`; collisions cause the load to fail.

`run` and `dev` read `.env` from the configuration directory. When using
`src/index`, they read `.env` from the project root. Variables already set in
the process take precedence. `check` does not load `.env` automatically.

## Running multiple shards

```sh
yuzuha run --shards 4
yuzuha run ./config/bot.ts --shards 8 --shards-per-process 2
yuzuha run --shards auto
```

`--shards` accepts `auto` or an integer from `1` to `4096`. `--shards-per-process`
accepts an integer from `1` to `4096` and requires `--shards`. `dev` still
runs in a single process only.

With `--shards`, the main CLI process loads `.env` from the configuration
directory (or the project root for `src/index`), validates `FLUXER_BOT_TOKEN`,
dynamically imports the optional peer dependency `@fluxerjs/sharding` (failing
with `SHARDING_UNAVAILABLE` if it is missing), and starts `ShardingManager` using
the CLI's own executable (`yuzuha run <config>`). This also works when discovery
finds `src/index` with `bootstrap()`. With `--shards auto`, the CLI gets the
server count through the REST endpoint `GET /users/@me/guilds` before spawning.
`SIGINT` and `SIGTERM` are forwarded to `manager.destroy()`, which waits for all
child processes to shut down cleanly.

In child processes spawned by `ShardingManager`, `yuzuha run` detects the
`FLUXER_SHARD_*` variables and the IPC channel, calls
`attachShardClientUtil(bot.client)` before `bot.login()`, starts `Scheduler` and
variable cleanup only on the leader shard by default (see
[Integrations](INTEGRATIONS.md)), and calls `notifyReady()` once connected.

## Validation and JSON output

```sh
yuzuha check ./yuzuha.config.ts --json
yuzuha check ./commands --json
```

On success, the command writes an object to stdout:

```json
{
  "valid": true,
  "version": "0.2.0",
  "commands": [
    {
      "name": "ping",
      "description": "Responde com a latência.",
      "usage": "!ping",
      "args": [],
      "flags": [],
      "examples": [],
      "subcommands": []
    }
  ]
}
```

`aliases` and `description` appear when the command defines them. The example
above shows the format, not how many commands the repository's configuration
contains. `args` and `flags` expose the name, type, whether the value is
required, aliases, description, choices, default value, and any limits.
Validators and other callbacks are omitted. `subcommands` uses the same format
recursively; `usage` contains the full path. The prefix comes from static
configuration. If the prefix is a function, the catalog uses `!` without
running that function.

On failure, the exit code is `1` and the error goes to stderr:

```json
{
  "valid": false,
  "code": "UNKNOWN_FUNCTION",
  "message": "..."
}
```

The `message` field contains the diagnostic and may include a line, column, and
script excerpt. Do not parse its wording; use `valid` and `code`. The
configuration, plugins, and commands are responsible for any logs they emit
during import, and those logs may be mixed into the output.

When validating only a directory, the bot uses built-in functions only. If your
scripts depend on plugin functions, validate the configuration that registers the plugin.

`check` validates names and aliases, definitions, permissions, and scripts. It
does not run commands, type-check TS, or verify the token or remote permissions.
The configuration and imported modules are trusted code and may have side effects.

## Offline diagnostics (`doctor`)

```sh
yuzuha doctor
yuzuha doctor ./yuzuha.config.ts --json
```

`doctor` runs local checks (`offline: true`) without connecting to the gateway
or exposing secrets:

- `node` and `sdk`: Check for Node `>= 22.13.0` and `@fluxerjs/core` pinned to `3.4.0`.
- `token`: Checks for a token in `FLUXER_BOT_TOKEN` or in `.env` alongside the
  configuration, without displaying its value or modifying `process.env`.
- `config`: Imports and validates the configuration and commands. Reports the
  `YuzuhaError` code on failure, such as `DISCOVERY_OPTIONS` or `CACHE_SWEEPER_OPTIONS`.
- `client`: Inspects `discovery` (reports `warn` for HTTP without TLS on a
  non-loopback address and hides URL credentials and query strings),
  `clientOptions` (`shardCount`, `shardIds`, `cache`, `ignoredEvents`), and active
  `cacheSweepers` (warns if `cache.messages: false` coexists with `cacheSweepers.messages`).
- `permissions` and `storage`: Validate permission names declared by commands
  and read/write access to the store path.

## Finding functions

```sh
yuzuha functions --category moderation
yuzuha functions --category storage --json
yuzuha functions --search mensagem
yuzuha functions --search reply --category messages
yuzuha functions --search '$nickname' --json
```

Built-in categories: `context`, `flow`, `guards`, `values`, `messages`, `embeds`,
`moderation`, and `storage`. The filter requires an exact match. An unknown
category produces an error and lists the available categories.

`--search <termo>` looks for a case-insensitive substring in names, aliases,
and descriptions. It trims surrounding whitespace and removes an initial `$`.
The comparison preserves accents and does not use fuzzy matching. Use single
quotes when passing `$` through the shell. Results retain catalog order. The
filter can be combined with `--category`, `--json`, `--catalog`, and the plugin
options, subject to their restrictions.

When nothing matches, text mode shows `Nenhuma função encontrada.`; `--json`
returns `[]` and `--catalog` returns `{ "version": 1, "functions": [] }`.
All three return exit code `0`. A missing or empty value for `--search`, or a
repeated flag, produces `USAGE`. An unknown category still produces `CATEGORY`,
even when the search finds no functions.

The listing uses the built-in registry without loading configuration or
plugins. In JSON, each function includes `name`, `aliases` when present,
`category`, `description`, `usage`, `minArgs`, and `maxArgs`. The executable
function is not serialized.

## Development mode

The watcher recursively watches `.js`, `.mjs`, `.cjs`, `.ts`, and `.mts`
command files, ignoring `.d.ts` declarations. Events close together are batched
before reloading. Reloads run one at a time.

An invalid load is rejected and the previous version stays active.
A valid load replaces only the commands from that directory. Manually
registered commands and those registered in `setup` stay in place.

Configuration, environment variables, and plugins are not reloaded. Changes
to imported dependencies may also require a restart because the ESM cache is
not cleared globally. Avoid initialization side effects in reimported modules.

On `SIGINT` or `SIGTERM`, the CLI closes the watcher, waits for running commands
(with a default limit of `10_000` ms in the CLI, or `timeoutMs` configured in
`runBot`), shuts down the client, closes the HTTP health check server if active,
and closes the store from the configuration. `unhandledRejection` and
`uncaughtException` report the failure via `onError`/`logger`, set
`process.exitCode = 1`, start the same time-limited shutdown, and remove the
listeners the CLI installed. Shutdown follows the ownership contract described
in [Storage](STORAGE.md).

When you pass `--health-port <porta>` (`1..65535`) to `yuzuha run` or
`yuzuha dev` (with optional `--health-host <host>`, default `127.0.0.1`),
the CLI starts `startHealthServer` before login, exposing `/health` and
`/healthz` (`200` when `ok`, `503` during `starting` or `closed`).
If `bot.options.metrics` implements `render()` (as `createPrometheusMetrics()`
does), the `GET /metrics` route is also exposed automatically on the same port.
See [OBSERVABILITY.md](OBSERVABILITY.md).

## Scaffolding a JavaScript or TypeScript project

```sh
yuzuha init ./meu-bot-js --js
yuzuha init ./meu-bot-ts --ts
```

The directory must be new. The scaffold includes three commands, `src/index`,
`.env.example`, `.gitignore`, run scripts, and `test/hello.test.js` or `.ts`
with `npm test`. TS includes `tsconfig.json`, type dependencies, and `tsx` for
tests. JS runs directly in Node as ESM.

By default, the dependency uses `^0.2.0` from npm. The `--local` option replaces
it with a `file:` dependency pointing to the installation that generated the
scaffold. Use `--local` when developing the library; share projects with the
npm dependency. Install dependencies before running `npm test`. See the
[quickstart guide](QUICKSTART.md).

## Bot templates

From a built checkout, list the options and scaffold a new directory:

```sh
node dist/cli.js templates
node dist/cli.js templates --json
node dist/cli.js init ../bot-comunidade --template community --ts --local
```

Templates: `simple`, `multifunctional`, `moderation`, `community`, `economy`,
`entertainment`, and `utility`. Each accepts `--js`, `--ts`, `--functions`, and
`--local`. The multifunctional template combines all sets: 24 command files,
with subcommands for rules, suggestions, polls, and notes. The templates include
embeds, a README with examples, and their own offline tests.

`templates` does not import configuration or connect. Its JSON output is a
list with `name`, `description`, and `commands` (paths of top-level commands).
Without `--template`, `init` keeps the original scaffold with `ping`, `hello`,
and `ban`. Until the next release, the new options require this built checkout.
See [Bot templates](BOT-BASES.md) for commands, limits, and permissions.

## Linting without imports

```sh
yuzuha lint ./commands --json
yuzuha lint ./scripts/boas-vindas.yz --catalog ./tooling/plugins.json
```

`lint` analyzes text only: `.yz`/`.yuzuha` files and static strings in JS/TS,
MJS/CJS, MTS/CTS, and JSX/TSX. It never imports targets, configurations, or
catalogs. It shares the editor's diagnostics for syntax, unknown functions,
arity, and source length. It does not type-check JS/TS. Dynamic template
literals have the lexical limitation described in [Editor and local diagnostics](EDITOR.md).

`--catalog caminho` can appear up to 16 times to add plugin metadata. Duplicate
names or aliases, including collisions with built-ins, are rejected.
Directory traversal does not follow symlinks and ignores `node_modules`,
`.git`, `dist`, `coverage`, `artifacts`, and `.d.ts`/`.d.mts`/`.d.cts`
declarations. Limits: 1000 files, 2 MB per file, 20 MB total, 32 directory
levels, and 10000 diagnostics. Each directory can contain up to 10000 entries.

JSON output is `{ valid, offline: true, files, diagnostics }`. Each diagnostic
includes `file`, `code`, `message`, offsets, and `range` with 1-based line and
column numbers. Diagnostics produce exit code `1` and a report on stdout.
Input and catalog errors go to stderr. No catalog functions are executed.

## Exporting catalogs

```sh
yuzuha functions --catalog > funcoes-completas.json
yuzuha functions --catalog --config ./yuzuha.config.ts --plugins-only > tooling/plugins.json
```

`--catalog` produces `{ version: 1, functions: [...] }`. Without configuration,
it includes only built-ins. `--config` must be explicit and imports trusted
configuration and setup without reading `.env`, loading the command directory,
or logging in. This operation does not discover configuration automatically.
Functions are not executed to generate metadata, but configuration and plugin
initialization code runs as usual. `--category` filters before export.

`--plugins-only` requires `--catalog` and `--config`. It removes built-in functions
by canonical name while keeping custom functions from any category. Use it
when supplying the catalog as an add-on to the editor or `lint`, which already
know the built-ins. `execute` is never exported. Fields must meet the editor's
catalog contract.

## Offline command scenarios

```sh
yuzuha test ./test/cenarios.json --json
```

The file is JSON with `version: 1` and `scenarios`. Full example:

```json
{
  "version": 1,
  "scenarios": [{
    "name": "resposta e autorização",
    "commands": [
      { "name": "ping", "code": "$reply[Pong]" },
      { "name": "ban", "code": "$ban[2;motivo]" }
    ],
    "members": [
      { "guildID": "100", "id": "1", "owner": false, "permissions": [], "rank": 10 }
    ],
    "messages": [
      { "content": "!ping", "expect": { "outcome": "success", "responses": ["Pong"] } },
      { "content": "!ban", "expect": { "outcome": "guarded", "actions": [], "errorCodes": [] } }
    ]
  }]
}
```

Each scenario creates a fresh `MockTransport`, `MemoryStore`, and mock
resources. Messages in the same scenario share state. HTTP and the scheduler
are disabled; unconfigured resources fail locally. This JSON cannot trigger
imports, `eval`, login, persistent storage, or real actions. Scripts use only
Yuzuha's restricted interpreter.

Optional scenario fields: `prefix` (default `!`) and `members`. Each command
accepts `name`, `code`, `aliases`, `permissions`, `botPermissions`, and `guildOnly`.
Members specify `guildID`, `id`, `permissions` by name, and `rank`. `owner`
defaults to `false` and `topRoleID` is optional. Entries replace mock members:
by default, server `100` has author `1` as owner, bot `999` as an administrator
with rank 90, and target `2` with rank 1. Configure the author explicitly when
testing permission denial.

Messages accept `content`, `authorID`, `channelID`, `guildID`, and `mentions`.
The defaults are author `1`, channel `200`, and server `100`; `guildID: null`
simulates a DM. `expect.outcome` is required: `success`, `guarded`, `error`, or
`ignored`. `responses`, `errorCodes`, and `actions` are optional. If specified,
they must match the arrays observed for that message exactly. `responses`
contains the text content of sends and replies in order; it does not check
embeds or attachments. `actions` contains `{ action, targetID }` pairs for
moderation. `errorCodes` records codes received by `onError`: guards do not
reach this hook, and function errors may be wrapped as `FUNCTION_ERROR`.

Limits per file: 5 MB, 100 uniquely named scenarios, 50 commands and 100
messages per scenario, 1000 messages total, and 100 members per scenario.
Each script or message has at most 100000 characters. The runtime uses a
cooperative 1 s deadline, 10000 calls, and 100000 output characters per execution.
Unknown fields, `run`, and embedded JS code are rejected.

The JSON report includes `valid`, `offline`, and results by scenario and
message, with observed values and the names of mismatched fields in
`mismatches`. A failed expectation results in exit code `1` but does not stop
other messages from running. Schema and compilation failures use the CLI's
diagnostic output on stderr.

## Maintaining state from the CLI

```sh
yuzuha data stats ./state.sqlite --json
yuzuha data cleanup ./state.sqlite --limit 100 --json
yuzuha data backup ./state.sqlite --file ./backup.json
yuzuha data restore ./state.sqlite --file ./backup.json --policy merge --json
yuzuha data restore ./state.sqlite --file ./backup.json --policy merge --apply
```

The store path must exist and end in `.json`, `.sqlite`, or `.db`. These
commands do not import configuration. Output is JSON even without `--json`.
`stats` reads statistics. `cleanup` commits a bounded batch of deletions and
accepts `--cursor` with the key returned by the previous batch. `backup` writes
the envelope to stdout or creates the file specified by `--file` with mode
`0600`. It refuses to overwrite an existing file.

`restore` requires `--file` and defaults to a dry run; only `--apply` commits
the restore. `--policy` accepts `replace` (default) or `merge`. Input backups
are limited to 50 MB. SQLite uses a read-only connection for statistics,
backups, and dry runs; these operations do not initialize tables or write
state. Stop writer processes and wait for them to exit before restoring.
See [Storage](STORAGE.md) for validation, conflicts, active claims, and merge rules.
