# Integrations and platform support

The 23/10/2026 audit covered the installed exports and declarations for
`@fluxerjs/core 3.4.0` and `@fluxerjs/builders 3.4.0`. Features from other packages
or versions do not become Yuzuha contracts just because an SDK page mentions them.

## Guilds and attachments

`Guild.features` is an array available in the SDK. The adapter copies it to
`GuildInfo.features`, and `ctx.guildFeatures()` returns another copy.
`ClientUser.leaveGuild(id)` requests to leave the guild; this version has no
`Guild.leave()`. `ctx.leaveGuild()` requires the guild owner, rejects DMs, and
does not let the bot leave a guild it owns. Being an administrator is not enough.

`AttachmentBuilder` accepts a Blob, ArrayBuffer, Uint8Array, or a file path or
URL string. It does not accept ReadableStream. Yuzuha provides a bounded stream
input that buffers bytes before upload. See the [images and attachments guide](IMAGES.md)
for the distinction and the limits.

## Components and application commands

The installed core package does not export ButtonBuilder, SelectMenuBuilder,
ModalBuilder, ApplicationCommand, or Interaction, and its event enum does not
include InteractionCreate. The official documentation recommends prefix commands
and webhooks instead of application command handlers.

Yuzuha therefore does not provide executable functions for `$button`, `$select`,
`$modal`, or application commands. No equivalent endpoint, payload, or event has
been verified in this dependency to support those names. For time-limited
conversations, use `awaitMessage`, `awaitReaction`, and `confirm`. They have their
own contracts and do not simulate clickable components.

Source: [official SDK patterns guide](https://github.com/fluxerjs/core/blob/main/apps/docs/content/guides/from-discordjs.mdx).
The missing exports were verified against the pinned package, not inferred from
the external page alone, which may track newer versions.

## Sharding and multiple instances

Core 3.4.0 accepts `ClientOptions.shardCount`, `shardIds`, `buildStrategy`,
`sessionStore`, and `identifyThrottler`. Yuzuha exposes shard context in the
native API through `bot.shard` and `ctx.shard` (`BotShard` / `ShardInfo`):

```ts
import { Yuzuha, shardIdForGuild } from 'yuzuha';

const bot = new Yuzuha({
  clientOptions: { shardCount: 4, shardIds: [0, 1] },
  sharding: { leaderShardID: 0, schedulerMode: 'leader' },
});

console.log(bot.shard?.ids, bot.shard?.isLeader);
console.log(shardIdForGuild('1234567890123456789', 4));
```

`bot.shard` is available when `YuzuhaOptions.sharding` (`true` or a
`ShardingOptions` object), `clientOptions.shardCount`/`shardIds`, `client.shard`,
or the `ShardingManager` `FLUXER_SHARD_*` environment variables are present
(`sharding: false` disables exposure). `ctx.shard` mirrors `bot.shard` in
commands and events with context.

| `BotShard` member | Behavior |
|---|---|
| `id`, `ids`, `count` | The process's first shard ID, assigned shard IDs, and total shard count |
| `isLeader` | `true` when `ids` includes `leaderShardID ?? 0` |
| `shardIdForGuild(guildID)` | `(BigInt(guildID) >> 22n) % BigInt(count)` |
| `broadcastEval(fn, { context? })` | Delegates to `ShardClientUtil.broadcastEval` under `ShardingManager`, or evaluates `[await fn(bot.client, context)]` locally in a single process |
| `fetchClientValues(prop)` | Delegates to `ShardClientUtil.fetchClientValues` or reads `[...]` locally (supports dot-separated paths) |
| `respawn({ delay? })` | Requests a respawn under `ShardingManager`; otherwise rejects with `YuzuhaError('SHARDING_UNAVAILABLE')` |

When `bot.shard.count > 1` and `options.lock` is absent, `schedulerMode` defaults
to `'leader'`. Only the leader process calls `scheduler.start()` and starts
periodic variable cleanup during `login()`. This avoids contention over
`JsonStore` or `SQLiteStore` without a distributed lock. With `options.lock` or
`schedulerMode: 'all'`, every process starts both. `'disabled'` turns off
automatic startup on all shards.

Separate processes use the optional peer `@fluxerjs/sharding`, loaded on demand.
If it is missing, startup fails with `ConfigError('SHARDING_UNAVAILABLE')`.
In a `ShardingManager` child process, `bot.login()` attaches `attachShardClientUtil`
automatically when needed and calls `notifyReady()` after connecting.

With the CLI, the supervisor also discovers `src/index` exported by `bootstrap()`:

```sh
yuzuha run --shards 4
yuzuha run --shards auto
```

Each child process imports the same instance prepared by bootstrap, loads the
commands once, and attaches `ShardClientUtil` before login.

Do not run serialized callbacks or `broadcastEval` with untrusted input from
users or scripts. For shared state across shards, prefer a transactional store
with distributed `Lock` and `RateLimiter` implementations. See the [Scheduler
guide](SCHEDULER.md).

### Redis for sharding across machines

`yuzuha/sdk/sharding-redis` mirrors the optional peer `@fluxerjs/sharding-redis`
3.4.0. The package provides `RedisBroker`, `RedisClusterCoordinator`, and
`RedisSessionStore` to coordinate shard leases across machines, relay cluster
messages, and preserve gateway sessions for resumption. It requires the `redis`
peer and connected clients supplied by the caller:

```ts
import { createClient } from 'redis';
import { RedisClusterCoordinator, RedisSessionStore } from 'yuzuha/sdk/sharding-redis';

const redis = createClient({ url: process.env.REDIS_URL });
const subscriber = redis.duplicate();
await Promise.all([redis.connect(), subscriber.connect()]);

const coordinator = new RedisClusterCoordinator({ redis, subscriber });
const sessionStore = new RedisSessionStore({ redis });
```

These objects are part of the native sharding infrastructure. Yuzuha mirrors the
subpath for use in trusted code but does not expose leases, pub/sub, or gateway
sessions to `$...` scripts. Lifecycle management, credentials, and distributed
coordination remain outside function mode.

Source: [official sharding guide](https://github.com/fluxerjs/core/blob/main/apps/docs/content/guides/sharding.mdx).
Live shard connections need validation on an authorized server. The library's
tests cover snowflake routing, leadership, mocked IPC, and a client that does not log in.

### In-process multi-bot cluster (`YuzuhaCluster`)

Sharding partitions the guilds for **a single token**. In contrast,
`YuzuhaCluster` and `YuzuhaClusterEvents` use `ClientCluster` to supervise
**multiple independent bots** in the same process, with separate tokens or
separate Fluxer instances via `discovery`:

```ts
import { MemoryStore, YuzuhaCluster, YuzuhaClusterEvents } from 'yuzuha';

const cluster = new YuzuhaCluster<{ prefix: string }>({
  botOptions: (_runtime, meta) => ({
    prefix: meta?.prefix ?? '!',
    store: new MemoryStore(),
  }),
  setup(bot) {
    bot.command({ name: 'ping', async run(ctx) { await ctx.reply('pong'); } });
  },
});

cluster.on(YuzuhaClusterEvents.RuntimeReady, entry => {
  console.log(entry.id, entry.status);
});

await cluster.addAll([
  { id: 'instancia-a', token: process.env.TOKEN_A!, meta: { prefix: '!' } },
  { id: 'instancia-b', token: process.env.TOKEN_B!, discovery: 'https://chat.exemplo.org', meta: { prefix: '?' } },
]);
```

Each entry has its own isolated `Client`, `Yuzuha`, command registry, and `Store`.
Neither the entries nor the internal configuration recipe retain tokens.
`restart(id, { token })` requires the new token explicitly, destroys the previous
bot and client without leaking listeners, and rebuilds the runtime with the same
non-sensitive configuration. See the [API reference](API.md).
