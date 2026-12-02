# Common problems

Start with `node --version`, `yuzuha --version`, and `yuzuha check`. For runtime
errors, configure `onError` to integrate with your logging. Without that
callback, the framework logs errors to `console.error`. The user-facing
message omits internal details. To filter for known codes in handlers, use
`isYuzuhaError(error, ...)` with the `YUZUHA_ERROR_CODES` catalog, or check for
the subclasses `ConfigError`, `StoreError`, and `TransportError`.

## Installation and runtime

| Symptom | What to check |
|---|---|
| `Cannot use import statement outside a module` | The consuming project needs `"type": "module"` or `.mjs` files |
| Missing entry point or `dist` | Run `npm run build` in the library before installing it in or scaffolding the consuming project |
| Missing `file:` dependency | In `--local` projects, keep the local installation or switch to the npm version of Yuzuha |
| Outdated CLI version | Run `npm ls yuzuha` in the consuming project and update the dependency |
| `node:sqlite` unavailable | Requires Node >=22.13; use JSON or memory storage if you do not need SQLite |
| SQLite experimental warning | Some Node versions mark this API as experimental; it is loaded only when you use SQLite |

Supported imports: `yuzuha`, `yuzuha/functions`, `yuzuha/sdk`, and `yuzuha/testing`.
Deep imports of internal modules are not part of the public package contract.

## Configuration and token

Configuration errors, invalid bot options, and missing tokens throw
`ConfigError` (a subclass of `YuzuhaError`).

`CONFIG_MISSING` means the CLI did not find a configuration in the current
directory. Pass the path explicitly or run the command from the bot directory.
`commands` is relative to the configuration directory, not necessarily the
directory you ran the command from. `CONFIG_INVALID` indicates an invalid
export or invalid types in the configuration. Codes such as `PREFIX`,
`EMOJI_OPTIONS`, `ENGINE_INVALID`, `MEMBER_CACHE_OPTIONS`,
`VARIABLE_SWEEP_OPTIONS`, and `OPTIONS` indicate invalid constructor options.

`TOKEN_MISSING` means you need to set `FLUXER_BOT_TOKEN`. `run` and `dev` read
`.env` alongside the configuration; calling `bot.login()` directly checks only
the process environment. A variable already set in the process takes
precedence over `.env`.

`check` does not log in or load `.env` automatically. Passing the check does
not verify that the token is valid, the server is reachable, or remote
permissions are correct.

## Script does not compile

| Code or symptom | Common cause |
|---|---|
| `UNKNOWN_FUNCTION` | Incorrect name or plugin not registered before loading |
| `ARITY` | Argument count does not match the signature |
| Unclosed bracket | Missing `]` or unescaped literal |
| Text containing `;` becomes another argument | Escape it as `\;`, using `String.raw` in JS/TS |
| `.id` appears as text | Use `$prop[$get[objeto];id]`; `.id` access is not part of the grammar |
| An embed reports an invalid part | Separate each `$title`, `$field`, and so on with `;` |
| Unknown `$endif` | Use `$if[condição;então;senão]` |

Function names are case-insensitive; variable names are case-sensitive.
`$reply[]` has no argument and is invalid. See the
[language guide](functions/LANGUAGE.md) and the [generated reference](functions/FUNCTIONS.md).

If the script uses a plugin function, validate the configuration rather than
the commands directory on its own: `yuzuha check yuzuha.config.ts`.

## Ignored message or duplicate command

The framework ignores messages from bots or from itself, messages with other
prefixes, unknown commands, recently seen IDs, and new messages during
shutdown. In tests, `mockMessage` creates a new ID. Reuse a message object to
simulate a duplicate.

`COMMAND_DUPLICATE` indicates a name or alias collision, including between
commands loaded from files and commands registered in `setup`. Names are
compared case-insensitively.

## Moderation refused or partially completed

The author and the bot both need the appropriate permission. The server owner,
the author, and the bot itself are protected. Administrator permission does not
bypass role hierarchy, and administrators cannot be timed out.

A reason is required and can be at most 512 characters. A timeout must be
positive and no longer than 28 days; message history deletion accepts integers
from 0 to 7.

`MODERATION_PARTIAL` means the API confirmed the action, but the case was not
saved. Preserve the error and its `cause`, check the store, and reconcile the
record. **Do not repeat the action.** `$try` does not catch partial failures.

A network failure after sending the request can leave the outcome unknown.
Check the server before retrying. See [STORAGE.md](STORAGE.md) for details.

## Missing data or store failure

Persistence and state validation failures throw `StoreError` (a subclass of
`YuzuhaError`). Similarly, structural failures in the transport adapter throw
`TransportError` (`ROLES_UNAVAILABLE`, `CHANNEL_GUILD`, `VOICE_CHANNEL`,
`MODERATION_ACTION`, plus `NOT_FOUND` and `API_ERROR` in `MockTransport`).

The default path is `~/.local/share/yuzuha/<nome>/state.json`. An absolute
`XDG_DATA_HOME` replaces `~/.local/share`; a relative path is ignored. If you
do not supply a name, the directory is `default`. Changing `name` changes the
default location; an invalid name fails with `STORE_NAME`.

`STORE_CORRUPT` leaves the file intact rather than starting over with empty
state. Stop the writers, make a backup, and inspect the schema and contents.
Do not delete the file as a first step. JSON allows only one writer per file.

`STORE_INVALID` means the transaction produced data outside the schema or data
that is not JSON. `STORE_ASYNC` indicates an asynchronous callback.
`STORE_CLOSED` indicates SQLite use after `close()`. `STORE_READONLY` indicates
an attempted write in CLI read-only mode. In these cases, the update is not
committed. Make network calls outside `update`.

SQLite can wait up to 5 seconds for a lock. Keep transactions short and
synchronous. To back up by copying files, close all writers first and preserve
WAL/SHM files when present.

## Reloading or shutting down

`dev` watches command files, keeps the previous version if reloading fails,
and preserves registrations from `setup`. Configuration, environment, and
plugin changes require a restart. Imported dependencies may remain in the ESM
cache. If the watcher is unavailable, restart `dev`.

To reload manually while keeping other commands, use `bot.reload(dir)`.
`bot.load(dir)` replaces the entire set for compatibility.

`destroy` waits for active executions. A native function with a promise that
never settles can prevent shutdown because the runtime deadline is cooperative.
If you injected a store, close it after `destroy`; the library does not own it.

## Gateway failures

The bot already handles the client's `error` and `shardError` events. They
reach `onError(error)` without a command context. Check that `ctx` exists before
accessing its fields. If the SDK emits both events for the same shard failure,
the framework reports it only once. Without `onError`, check the process's
error output. `destroy()` waits for pending error callbacks, so a callback that
never finishes prevents shutdown from completing.
