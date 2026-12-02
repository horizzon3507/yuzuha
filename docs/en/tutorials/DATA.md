# Per-server data: a counter with atomic increments

Implement a per-server counter and choose between `get`, `set`, `update`,
and transactions without losing increments. State lives in the store
configured for the bot, so the handler does not need to open files or access
SQLite directly.

## Choose the scope

| Access | Scope |
|---|---|
| `ctx.data.guild` | Current server |
| `ctx.data.user` | Current author |
| `ctx.data.global` | The bot's entire store |
| `ctx.data.userFor(id)` | An explicitly selected user in a server context |

Use `guildOnly: true` for commands that require a server. A key named
`contador` in `guild` is distinct from the same key in `user` or `global`.

Persisted values are JSON: objects, arrays, strings, finite numbers, booleans,
and `null`. Functions and process resources cannot be persisted.

## Increment with an atomic operation

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'contar',
  guildOnly: true,
  async run(ctx) {
    const total = await ctx.data.guild.update('contador', current => {
      if (typeof current !== 'number') {
        throw new Error('O contador armazenado precisa ser um número.');
      }
      return current + 1;
    }, 0);
    await ctx.reply(`Contagem: ${total}`);
  },
});
```

When the key is missing, `!contar` replies with `Contagem: 1`. Two concurrent
invocations starting from zero produce `Contagem: 1` and `Contagem: 2` without
losing an increment.

`0` is the fallback when the key does not exist. The callback takes the current
value, returns the next value, and must be synchronous. The store serializes
the update and commits the validated state. If the callback throws, the change
is not committed.

Reading with `get`, adding to the value, and writing with `set` can lose
increments when two commands read the same number. `update` keeps the read and
write in the same transaction. Do not make HTTP requests, send replies, or
perform moderation inside the state callback: a rollback cannot undo external
effects.

## Read and write settings

```ts
await ctx.data.guild.set('boasVindas', { canal: '123', habilitado: true });
const configuracao = await ctx.data.guild.get('boasVindas', null);
```

The `get` fallback does not write a key. Reads return independent copies, so
mutating a returned object does not save a new setting. Use `set` or `update`
to persist changes. Validate the shape of old data before using it in an
operation.

## Set expiration for temporary data

```ts
await ctx.data.user.set('rascunho', { texto: 'Ainda em edição' }, { ttlMs: 60_000 });
const restante = await ctx.data.user.ttl('rascunho');
await ctx.data.user.expire('rascunho', null);
```

`ttlMs` is a duration in milliseconds, and `ttl` returns the time remaining.
`expire(..., null)` clears the expiration and makes the key persistent.

A `set` without a TTL also writes a value that does not expire. `update`
preserves the expiration of a value that is still live, and reading an
expired value uses the fallback. See the
[special values returned by `ttl`](../STORAGE.md) before handling the result.

## Choose a backend

An in-memory store is useful for tests and disposable data. JSON uses atomic
file replacement. SQLite uses WAL and transactions for concurrent processes.

Default paths follow XDG. Using a different bot name gives it separate
default state. Switching backends does not migrate data automatically.

## Close shared stores

The caller retains ownership of stores supplied to the bot. Await
`bot.destroy()` before closing a shared store. The CLI closes the stores
from its configuration as part of its own lifecycle.

For transactions across keys, backup, restore, and partial failures, see the
[guide to state and persistence](../STORAGE.md). For scripts, see
[declarative transactions](../functions/LANGUAGE.md) and the
[`$dataTransaction` signature in the function catalog](../functions/FUNCTIONS.md).
