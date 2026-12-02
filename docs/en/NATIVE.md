# Main guide: bots in JavaScript and TypeScript

This is the primary path in Yuzuha: commands and events in JS/TS, without `$...`
functions. Function mode is optional, imported from `yuzuha/functions`, and shares
transport, persistence, guards, and moderation with native commands.
The Fluxer.js client remains accessible for SDK-specific features.

The examples use public imports from **Yuzuha 0.2.0**. JavaScript uses the same
imports and objects; TypeScript adds inference and static validation.

## A command with inferred arguments

```ts
import { Yuzuha, arg, defineCommand } from 'yuzuha';

const bot = new Yuzuha({ prefix: '!' });

bot.command(defineCommand({
  name: 'somar',
  description: 'Soma dois números inteiros.',
  args: {
    a: arg.integer().required(),
    b: arg.integer().default(1),
  },
  async run(ctx) {
    const a = ctx.args.get('a'); // number
    const b = ctx.args.get('b'); // number: o padrão resolve a ausência
    await ctx.reply(String(a + b));
  },
}));

await bot.login();
```

`!somar 10 5` replies `15`; `!somar 10` replies `11`. In TypeScript, the key
passed to `get` is also checked; you do not need `Number(...)` or a cast.
An optional argument without a default value includes `undefined` in its type.

Use object schemas in `defineCommand` or directly in `bot.command`: both
normalize arguments into the definitions used by the framework while preserving
inference. The previous `args: [{ name, type, ... }]` format remains valid, and
`ctx.args` keeps its `Map` interface.

## Arguments and validation

| Builder | Value delivered to the handler |
|---|---|
| `arg.string()` / `arg.text()` | `string` |
| `arg.number()` | Finite `number` |
| `arg.integer()` | Safe integer `number` |
| `arg.boolean()` | `boolean` |
| `arg.user()` | User ID as `string`, normalized from ID/mention |
| `arg.channel()` | Channel ID as `string`, normalized from `<#id>` or ID |
| `arg.role()` | Role ID as `string`, normalized from `<@&id>` or ID |
| `arg.member()` | `MemberInfo` resolved in the current guild (`NOT_IN_GUILD` in DM) |
| `arg.url(options?)` | Validated `URL` instance (`http:`/`https:` by default, no credentials/`javascript:`/`data:`) |
| `arg.enum(valores)` | Literal union `Values[number]` validated case-sensitively |
| `arg.duration()` | Duration in milliseconds, as `number` |
| `arg.custom<T>(name)` | Custom type registered via `bot.argumentType(name, ...)` |

Builders are immutable. `required()`, `optional()`, and `default(value)` define
how absence is handled. `min(n)` and `max(n)` bound numbers; for text, they bound
length. `choices([...])` restricts values and infers a literal union.
`validate(predicate, message)` adds synchronous validation.

```ts
const modo = arg.text().choices(['resumo', 'completo']).default('resumo');
const quantidade = arg.integer().min(1).max(100).default(10);
const motivo = arg.text().min(3).max(500).rest().required();
```

Arguments follow the order of the schema properties and are positional.
`rest()` gathers the remaining tokens and must be on the last argument. Quotes
allow an argument with spaces. `boolean()` accepts `true/false`, `yes/no`,
`sim/não/nao`, and `1/0`.

`user()`, `channel()`, and `role()` only extract the snowflake, without network
calls. To resolve an already-validated member in the current guild as `MemberInfo`,
use `arg.member()`: it requires a guild (`NOT_IN_GUILD` in DM), queries
`ctx.resources.users.member` (falling back to `ctx.transport.member` when
`resources` was not injected), and converts absence or 404 into a `GuardError` with
`INVALID_ARGUMENT`. `arg.url({ protocols? })` requires `http:`/`https:` by default
(or the normalized `protocols` list) and rejects embedded credentials,
`javascript:`, and `data:`. `arg.enum(['asc', 'desc'])` infers the literal union with
case-sensitive comparison and rejects empty lists with `ARGUMENT_SCHEMA`.
In legacy commands or code that receives only `CommandContext`,
`ctx.args.require(name)` enforces presence; `string/number/boolean(name)`
check the type and return `undefined` if absent.

### Custom argument types

To convert domain-specific inputs (shop items, codes, persisted entities)
with full static inference in `args` and `flags`, register a
`CustomArgumentType<T>` via `bot.argumentType(name, definition)` and reference it with
`arg.custom<T>(name)`:

```ts
import { GuardError, Yuzuha, arg, defineCommand } from 'yuzuha';

interface ItemLoja { id: string; preco: number }

const bot = new Yuzuha({ prefix: '!' });

bot.argumentType<ItemLoja>('item', {
  description: 'Item cadastrado na loja.',
  async parse(raw, ctx) {
    const catalogo = await ctx.data.guild.get('itens', {}) as Record<string, ItemLoja>;
    const item = catalogo[raw.toLowerCase()];
    if (!item) throw new GuardError(`Item inexistente: ${raw}.`, 'INVALID_ARGUMENT');
    return item;
  },
});

bot.command(defineCommand({
  name: 'comprar',
  args: { item: arg.custom<ItemLoja>('item').required() },
  async run(ctx) {
    const item = ctx.args.get('item'); // ItemLoja
    await ctx.reply(`Comprado: ${item.id} (${item.preco} moedas).`);
  },
}));
```

`parse(raw, ctx)` may be synchronous or asynchronous. When it throws `GuardError`, the
framework appends `Uso: ...` and treats the result as `'guarded'`; other errors
propagate untouched to `onError`. Empty or duplicate names, names that collide with
built-in types, or referencing a type not yet registered on the bot throw
`YuzuhaError` with code `'ARGUMENT_TYPE'`.

## Moderation with a shared service

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ban',
  guildOnly: true,
  cooldown: '5s',
  args: {
    membro: arg.user().required(),
    motivo: arg.text().min(3).max(500).rest().required(),
  },
  async run(ctx) {
    const caso = await ctx.mod.ban(ctx.args.get('membro'), {
      reason: ctx.args.get('motivo'),
      deleteMessageDays: 0,
    });

    await ctx.reply(`Membro banido. Caso #${caso.id}.`);
  },
});
```

`ctx.mod.ban`, `kick`, `timeout`, and `unban` use the author, bot, and hierarchy
checks from the moderation services. The target accepts an ID or an object with `id`.
Case recording is enabled by default and returns a `CaseRecord`.
With `{ record: false, reason: '...' }`, the return value is `undefined`.

```ts
await ctx.mod.timeout(alvoID, { duration: '10m', reason: 'Spam repetido' });
await ctx.mod.kick(alvoID, { reason: 'Conta abusiva', record: false });
await ctx.mod.unban(alvoID, { reason: 'Recurso aceito' });
```

The remote action and case persistence do not form a single transaction. If the action
succeeds and saving the case fails, `PartialModerationError` reports the partial result.
Do not retry moderation automatically. See [storage and execution](STORAGE.md).
The previous `ctx.moderate(...)` method remains available.

## Scoped data and atomic updates

```ts
import { assert, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ponto',
  cooldown: '10s',
  async run(ctx) {
    const pontos = await ctx.data.user.update('pontos', atual => {
      assert(typeof atual === 'number', 'O saldo salvo não é numérico.');
      return atual + 1;
    }, 0);

    await ctx.reply(`Você tem ${pontos} pontos.`);
  },
});
```

`ctx.data.user` scopes to the author; `guild` scopes to the current guild and requires
guild execution; `global` shares data across commands in that store. The user scope
does not include the guild ID. All scopes provide `get(name, fallback?)`,
`set(name, value)`, `delete(name)`, and `update(name, updater, fallback?)`.

`update` performs the read and write in the same store update. Its callback
is synchronous: receive and return a JSON value, with no requests or `await` inside it.
Atomicity covers the contract and the store transaction; it is not a transaction with
the Fluxer API nor a multi-process coordination guarantee for JSON.
The value read is `JsonValue`, so validate its shape before operating on it. The return
type of `update` infers the type produced by the callback; in this example, `number`.

## Messages over the Yuzuha transport

```ts
const enviadaID = await ctx.send('Processando…');
await ctx.edit(enviadaID, 'Concluído.');
await ctx.react('✅');
await ctx.delete(enviadaID);
```

| Method | Default target and return value |
|---|---|
| `reply(payload)` | Reply to the original message; returns ID |
| `send(payload, channelID?)` | Current channel; returns ID |
| `edit(messageID, payload, channelID?)` | Current channel; returns `void` |
| `delete(messageID, channelID?)` | Current channel; returns `void` |
| `react(emoji, messageID?, channelID?)` | Original message and current channel; returns `void` |

The payload accepts text or the Yuzuha object with `content` and `embeds`. These
methods go through the transport, allowing `MockTransport` to be used in tests.
For attachments and full send options, use the SDK.

## Using the SDK directly

`ctx.client` is the real client. `ctx.nativeMessage` is the original `Message` when
the incoming event provides one; it may be absent in manual dispatch and tests.
The normalized object remains available at `ctx.message`.

```ts
const guildID = ctx.requireGuild();
const guild = await ctx.client.guilds.fetch(guildID);
const membro = await guild.members.resolve(alvoID);
await ctx.reply(`${membro.displayName}: ${membro.roles.roleIds.length} cargos.`);
```

A manually constructed `CommandContext` must receive `native: { client }`
to expose the client. Without it, `ctx.client` throws `NATIVE_UNAVAILABLE`.
`bot.handle` with a mock transport can be tested using only Yuzuha services.
Direct calls to the client require your own mocks or fixtures.

`yuzuha/sdk` re-exports the public root exports of the SDK. This lets you
import `Events`, `AttachmentBuilder`, `EmbedBuilder`, and the Fluxer.js types.
The full signature of these classes comes from the SDK pinned at 3.4.0.

SDK subpaths are also mirrored: `yuzuha/sdk/client`, `yuzuha/sdk/errors`,
`yuzuha/sdk/message`, `yuzuha/sdk/cluster`, and `yuzuha/sdk/internal` correspond to the
homonymous paths of `@fluxerjs/core`. Satellite packages appear as
`yuzuha/sdk/types` (with `yuzuha/sdk/types/routes`), `yuzuha/sdk/rest` (with
`yuzuha/sdk/rest/request-manager`), `yuzuha/sdk/ws`, `yuzuha/sdk/builders`,
`yuzuha/sdk/collection`, and `yuzuha/sdk/util`. `yuzuha/sdk/voice`,
`yuzuha/sdk/sharding`, and `yuzuha/sdk/sharding-redis` re-export the corresponding
optional packages and only work when the matching peer dependency is installed.

## Native resources

The `$...` functions for users, roles, channels, messages, collectors, webhooks,
emojis, stickers, threads, and invites use a set of contracts in `Resources`,
also available on `ctx.resources`. Scripts and native commands share the
same translation layer to the SDK.

```ts
const membro = await ctx.resources.users.member(ctx.requireGuild(), alvoID);
const canais = await ctx.resources.channels.list(ctx.requireGuild());
const fixadas = await ctx.resources.messages.pinned(ctx.message.channelID, 10);
await ctx.reply(`${membro.displayName}: ${canais.length} canais, ${fixadas.length} fixadas.`);
```

| Area | Main operations |
|---|---|
| `users` | `user`, `member`, `members`, `memberCount`, `guild`, `bans`, `auditLogs`, `setPresence` (`(status, activity?)` or `PresenceInput`), `searchMembers`, `setNickname`, `editGuild`, `me`, `transferOwnership`, `discoveryStatus`, `applyForDiscovery`, `editDiscoveryApplication`, `withdrawDiscoveryApplication` |
| `roles` | `list`, `resolve`, `has`, `create`, `edit`, `delete`, `add`, `remove`, `move`, `setRoleHoistPositions`, `resetRoleHoistPositions` |
| `channels` | `list`, `get`, `create`, `edit`, `delete`, `setSlowmode`, `slowmode`, `sendTyping`, `rtcRegions`, `follow`, `followerStats`, `addRecipient`/`removeRecipient` in group DMs, `editThreadDefaults`, `setDefaultForumLayout`, `overwrite`, `permissionsFor`, `move`, `setCategory` |
| `messages` | History with cursors, `pinnedPage`, `reactionUsersPage`, `dm`, `forward`, `crosspost`, `crosspostSource`, `search`/`searchAll` with advanced filters, `bulkFetch`, `bulkDelete`, `purge`, `bulkDeleteOwn`, `acknowledgePins`, `clearReadState`, `purgeDM`, `deleteAttachment`, `sendTo`, `sendFiles`, `sendBytes`, `sendAttachments` |
| `collectors` | `awaitMessage`, `awaitReaction` (positional or `AwaitReactionInput`), `collectMessages`/`collectReactions` streams (AsyncIterable) with synchronous `filter` |
| `gateway` | `fetchMembers` (awaitable by chunks), `requestMembers`, `requestGuildCounts`, `requestChannelCounts`, `requestForumUnreads`, `subscribeThreads`, `send` |
| `instance` | `describe`, `gatewayInfo`, `application`, `oauthApplications`, `emojiMetadata`, `stickerMetadata`, `resolveEmoji`, `emojiSource`, `stickerSource`, `discoveryCategories`, `searchDiscoveryGuilds`, `experiments`, `refreshAttachmentUrls`, `badges`, `channelPostData` |
| `self` | `fetch`, `guilds`, `leaveGuild`, and `deleteMyMessages` with sudo verification |
| `cache` | `stats`, `sweepMessages`, `sweepMembers`, `sweepUsers`, `sweepChannels`, `sweepGuilds`, `cascadeChannel`, `cascadeGuild` |
| `webhooks` | `fetch`, `list`, `create`, `send`, `edit`, `delete`, `fetchMessage`, `editMessage`, `deleteMessage` |
| `expressions` | Emoji/sticker CRUD, `createEmojisBulk`, `createStickersBulk`, `cloneEmoji`, `cloneSticker` |
| `threads` | `create`, `archive`, `unarchive`, `forumPost`, `addMember`, `removeMember`, `members`, `member`, `edit`, `join`, `leave`, `setLocked`, `editSelf`, `editDefaults`, `search` |
| `invites` | `get`, `create`, `delete`, `list`, `vanity`, `setVanity` |

There is also `ctx.deleteCommandMessage()` (degrades `reply` to `send`), and `send`/`reply` accept `{ ttlMs }` for temporary messages deleted by the bot timer.
`ctx.expire(messageID, ttlMs, channelID?)` schedules deletion of an existing
message — the scheduled counterpart to `ctx.delete`, with the same `ttlMs` validation
(1s–24h, synchronous `INVALID_ARGUMENT`) and the same injectable `deleteLater` from the bot.

`ctx.purge(count, { of? })` deletes the last `count` messages in the channel
(1 to 1000; with `of`, only those from that author) and includes the command message in
the batch without counting it toward the total. It returns `{ deleted, via }` — `deleted` excludes
the IDs from `include`, so the deleted command message does not count; `via`
is `'bulk'` or `'each'` when the bulk route fails and deletion falls back
message by message. The resources path is `messages.purge(channelID,
{ limit, authorID?, include? })` — it lists the last `limit` messages,
filters by author, prepends deduplicated `include` IDs to the batch, and returns
`{ deleted, deletedIDs, via }`: `deletedIDs` contains everything that was removed
(including deleted `include` IDs), while `deleted` counts only what came from
the listing. `messages.bulkDelete(channelID, ids, { fallback: 'each' })`
accepts an optional third parameter: with `each`, a failure of the bulk route
itself (e.g. 404/405) retries deletion per message — per-ID failures
propagate as before and the per-message phase is not retried. On
`ctx.resources`, `purge` and `bulkDelete` require `ManageMessages` from both author
and bot in guild channels. `purge` is optional on custom `Resources`
adapters; without it, `ctx.purge` throws `NATIVE_UNAVAILABLE`.

`ctx.mod.canBan`/`canKick`/`canModerate` return `false` for guard failures — permission, hierarchy, invalid target, and missing member (`MEMBER_NOT_FOUND`); real errors are still thrown.

`purgeDM` in personal note channels (type 999) can only be called through
`bot.resources`, without an authorization wrapper.

Return values are normalized, serializable objects (`UserInfo`, `MemberInfo`,
`MessageInfo`, etc.), not SDK instances. This keeps the same data across
scripts, tests, and the native context. For uncovered methods, use
`ctx.client`; the list of gaps is in [FUNCTION-GAPS.md](functions/FUNCTION-GAPS.md).

`messages.pinnedPage(channel, { limit, before })` preserves pin order and returns
`messages`, `pinnedAt`, `hasMore`, and `nextBefore`. `messages.reactionUsersPage`
takes the same arguments as `reactionUsers` and returns `users` as IDs,
`hasMore`, and `nextAfter`. The previous methods continue returning arrays.
`users.auditLogs(guildID, input?)` continues accepting a numeric `limit` (1 to 100,
default 50) and also accepts `{ limit?, userID?, actionType?, before?, after? }`
(mutually exclusive `before` and `after` cursors), returning entries with
`changes` (`key`, `oldValue?`, `newValue?`) and `options` normalized to camelCase
(`channelID`, `messageID`, `deleteMemberDays`, `membersRemoved`, `roleName`,
`applicationID`, etc.) or `null`; on context, it requires `ViewAuditLog` from both author and bot.
`threads.member(threadID, userID)` returns an individual member with flags and
mute metadata. Custom adapters implementing the full contracts
must provide these methods; `mockResources` continues accepting partial overrides.

All mutations on `ctx.resources.expressions` require `ManageExpressions` from
both author and bot in the context's guild. `webhooks.send` and `webhooks.editMessage`
accept `embeds` (up to 10), `files` (`AttachmentSpec | BinaryAttachmentSpec`, up to
10 files and 10 MB), `allowedMentions` (safe default with no mentions), and
`threadID`, allowing you to send embeds or attachments alone without `content`.
`webhooks.edit(id, token, input, reason?)` continues accepting a `string` to
rename and also accepts `{ name?, avatar?, channelID? }` (`Uint8Array`, image data URI,
base64, or `null`); when `channelID` changes on context, `ManageWebhooks`
is also checked on the destination channel. `webhooks.fetchMessage(id, token,
messageID, { threadID? })` returns a normalized `MessageInfo` with the same guard.
Direct access via `bot.resources` or
`ctx.client` retains the authority of trusted native code.

A real bot creates `FluxerResources` automatically. The `resources` option lets
you replace the implementation; without it, `ctx.resources` throws `NATIVE_UNAVAILABLE`.
The full contracts are exported from the package root.

```ts
const usuarios = await ctx.resources.messages.reactionUsers(ctx.message.channelID, mensagemID, '👍', 100);
const membros = await ctx.resources.threads.members(threadID, 100, ultimoUsuarioID);
await ctx.resources.channels.move(canalID, 0);
await ctx.resources.channels.setCategory(canalID, null);
```

`reactionUsers` returns IDs in API order; use the last one as the `after` cursor.
`threads.members` returns `ThreadMemberInfo[]`, with `threadID`, `userID`,
`joinedTimestamp`, and `flags`; its cursor is also a user ID. Both methods
accept 1 to 100 items per call. Positions start at 0. Categories must
belong to the same guild as the channel.

`expressions.createEmoji` and `createSticker` take a **base64** image, per
the SDK. `$createEmoji[name;url]` downloads and converts it using `ctx.http`;
`$createSticker` takes base64 directly. Sticker editing supports name,
description, and reason; tags are accepted on creation.

`collectors.collectMessages` and `collectors.collectReactions` return an
`AsyncIterable` that yields each collected item until the limit (`timeMs`, `max`, or
`signal`) or command cancellation. `CollectedMessageInfo` includes all
fields of `IncomingMessage` (`id`, `channelID`, `guildID`, `authorID`,
`authorName`, `authorBot`, `content`, `mentions`, and `raw`). `awaitMessage`,
`collectMessages`, `collectReactions`, and `awaitReaction` (in the positional signature,
with `AwaitReactionOptions`, or with `AwaitReactionInput`) accept a synchronous
`filter` predicate, validated with `COLLECTOR_BOUNDS` and evaluated after the built-in
filters (`userID`, `contains`, `emojis`); if `filter` throws an exception or
returns a non-boolean value, the collector rejects immediately and removes listeners
and timers without leaks. Reactions require `messageID`: the SDK collector is
per-message. Iterators are single-use; each call creates a new stream.

`messages.bulkFetch` batches window requests per channel and hydrates messages
by default; `hydrate: false` returns the raw API payloads. `searchAll` is the
client's global search with the same filters and pagination as `search`.

`gateway.fetchMembers({ guildID, query?, limit?, userIDs?, presences?, nonce?, timeoutMs?, signal? })`
sends the opcode 8 request with a unique `nonce` per call and awaits all
`guildMembersChunk` chunks for that `(guildID, nonce)`, returning `{ guildID, members,
notFound, chunkCount, nonce }` with a default timeout of `15_000` ms
(`GATEWAY_TIMEOUT`) and `AbortSignal` support (`ABORTED`; `ctx.resources.gateway`
combines `ctx.signal` automatically). The remaining `gateway` methods send
raw requests without awaiting a response — results arrive through client
events — and `users.guildCounts` / `users.channelCounts` await live counts.

Custom implementations of the `Resources` contracts must provide the
`gateway`, `instance`, `self`, and `cache` areas in addition to the previous ones;
`CollectorsResources` gained `collectMessages`/`collectReactions` and `MessagesResources` gained
`searchAll`/`bulkFetch`. For tests that exercise only part of the resources,
use `mockResources`, which accepts partial per-method implementations.

## Member and message lookup and management

`arg.user().anywhere()` marks a `user` argument that may appear in any
position: the mention (`<@id>`/`<@!id>`) or 17–20 digit ID is removed from the
tokens before positional parsing (`purge 2 @user` and `purge @user 2` both bind
`count=2`/`target=id`), and the rest (`arg.string().rest()`) receives the remaining
tokens. Only one `anywhere()` per command is allowed, and only on `arg.user()`.

`ctx.members.search(query, limit?, offset?)` returns `members`, `total`, `hasMore`,
and `indexing`. `ctx.members.setNickname(userOrObject, nicknameOrNull, reason)`
shares the checks of `$nickname`: both author and bot need permission,
the bot must outrank the target in hierarchy, and the owner is protected. To change
their own nickname, the author can use `ChangeNickname`; `ManageNicknames` also
works. The reason must be 1 to 512 characters; an empty or null nickname removes it.

`ctx.members.resolve(query)` resolves a member from free text:
mention (`<@id>`), snowflake ID, exact name, or prefix, insensitive to
accents and case (NFD normalization). The result is `{ status }` with
`found` (`id`, `label` nickname > display name > username,
`mention`, `via`), `ambiguous` (`candidates` with up to 5 items in
deterministic order), or `missing` (`query`). `ctx.members.resolveUser(query,
{ default? })` resolves by mention/ID for users who may not be
members (`found`/`missing` only); with an empty or missing query,
`default: 'author'` resolves the context author — including in DMs, without
requiring a guild — and an ID or mention in `default` acts as a fallback.
`ctx.members.resolveBan(query)` does the same over the
ban list (a `found` result includes `reason`); `users.resolveBan(guildID,
query)` is the resources form.

`cleanReason(text, { maxLength? })` strips user, role, and channel mentions,
collapses whitespace, and truncates to 512 characters (the reason limit) —
use it to compose the reason from the rest of the command text.

`channels.overwrite(channel, target, input, { merge: true })` applies the bits
of `input.allow`/`input.deny` as a PATCH over the existing overwrite:
allow bits are removed from deny (and vice versa), `input.neutral`
returns bits to the inherited state, and any other bit is preserved. Without
`merge`, the behavior is the usual full PUT (`neutral` becomes an error).
`channels.lock(channel, { permission?, targetID?, reason? })` denies the
permission (default `SendMessages` in text, `Connect` in voice; default target
`@everyone`); `channels.unlock` returns the bit to inherited — without granting
allow. Both return `{ channelID, targetID, permission, locked }` and are
idempotent, with the same authorization as `overwrite` (`ManageChannels`).

`users.bannerURL(userID, guildID?, { size? })` reads the banner through the profile
endpoint (guild banner first when `guildID` is provided, then the
global one) — animated hashes (`a_*`) become `.gif`. `UserProfileInfo` (global and
guild) provides `bannerURL` ready to use. Info objects (user, member,
guild, emoji) already come out with the right extension for animated assets.

`cdn` (root and `ctx.cdn`, without depending on the client) builds CDN URLs:
`avatar`, `banner`, `guildIcon`, `guildBanner`, `guildSplash`,
`memberAvatar`, `memberBanner`, `emoji`, `sticker`, and `asset(url, { size?,
format? })` (power-of-two sizes from 16 to 4096). The media base is
configurable via `YuzuhaOptions.cdn.mediaBase` (HTTPS URL).

`YuzuhaOptions.emoji` registers a name → emoji map exposed as `bot.emoji`
and `ctx.emoji` in commands and context events (`ctx.emoji['check']`).
Entries are copied at construction into a null-prototype registry
(`ctx.emoji['constructor']` does not resolve inherited members). The registry is
live: mutations through `bot.emoji` appear in subsequent contexts without recreating
the bot; a new set requires new options at construction, since command reload
does not reconstruct the bot.

`resources.users.setNickname` is the low-level port, like direct SDK access;
use `ctx.members` for author authorization. The other ports keep the bot's remote
authority and do not replace declarative command guards.

```ts
const page = await ctx.resources.messages.search({
  content: 'reunião', guildID: ctx.guildID, limit: 25,
});
const history = await ctx.resources.messages.list(ctx.message.channelID, 20, { before: mensagemID });
await ctx.resources.messages.dm(usuarioID, 'Olá!');
await ctx.resources.messages.forward(destinoID, origemID, mensagemID);
await ctx.resources.messages.sendAttachments(ctx.message.channelID, [
  { name: 'a.txt', data: new TextEncoder().encode('conteúdo'), description: 'Texto' },
  { name: 'b.png', url: 'https://example.com/b.png' },
]);
```

Message search returns `{ indexing, messages, total, cursor }`; pass
`cursor` to the next search. Only one of `before`/`after`/`around` is allowed
in history. `threads.search` returns indexing status and `retryAfter` when the index
is not ready. Native attachments accept up to 10 files and 10 MB of bytes in total;
URLs are fetched by the SDK, subject to its policy and remote limits.

### Cross-key transactions

```ts
const contagem = await ctx.data.transaction(tx => {
  const guild = tx.guild.update('usos', value => Number(value) + 1, 0);
  tx.user.update('usos', value => Number(value) + 1, 0);
  tx.global.set('ultimoServidor', ctx.guildID);
  return guild;
});
```

`tx.guild`, `tx.user`, and `tx.global` provide synchronous `get`, `set`, `delete`, and `update`.
An exception, non-cloneable result, async callback, or invalid state
aborts everything. Inputs, reads, and return values are isolated by copying; keeping
the `tx` reference does not allow using it afterward. In DMs, global/user work;
accessing guild aborts the transaction. Do not await I/O inside the callback.

## Profiles, voice, and execution

```ts
await ctx.mod.move('123', { channelID: '456', reason: 'organizar a sala' });
await ctx.mod.mute('123', { enabled: true, reason: 'ruído' });
await ctx.mod.deafen('123', { enabled: false, reason: 'restaurar áudio' });
const perfil = await ctx.resources.users.profile('123', ctx.guildID);
const contagens = await ctx.resources.users.guildCounts(ctx.guildID, { signal: ctx.signal });
const ativas = await ctx.resources.threads.active(ctx.requireGuild());
const arquivadas = await ctx.resources.threads.archived('456', { type: 'public', limit: 50 });
```

All three voice actions require a reason, author and bot permissions, and hierarchy.
`move` accepts `channelID: null` to disconnect and checks effective permissions in
the destination; the adapter rejects destinations outside the guild or without a voice type.
General permission rules are conservative and also require the guild-level grant.
Use `record: false` to omit the case while keeping guards and effect tracking.
A failure to save the case after the action produces `PartialModerationError`.

Archived threads accept `public`, `private`, or `joined`. The limit is 2–100;
`before` is a timestamp for the first two types and an ID for `joined`.
The return value includes `threads`, `members`, `hasMore`, and `nextBefore`; live counts
await gateway events with a 5s timeout (configurable from 1 to 60000 ms).

`channels.create` accepts type `GuildLink` with an HTTP(S) `url`, and `channels.edit`
accepts `url`, `contentWarningLevel` (0, 1, or null), and `contentWarningText`.
Script helpers verify author/bot and guild; native ports follow
client authority. `bot.voiceStates` and `ctx.voiceStates` (`VoiceStateTracker`)
track guild voice states in memory (`get(guildID, userID)`,
`guild(guildID)`, `channel(guildID, channelID)`, `userChannel(guildID, userID)`,
`size`, `clear(guildID?)`), automatically synchronized by `voiceStateUpdate`,
`voiceStatesSync`, `channelDelete`, `guildDelete`, and cleared on `destroy()`.
`ctx.voice` delegates audio to the official optional package;
`ctx.music` provides Lavalink queues and controls; `FluxerLavalinkBridge` publishes
audio to Fluxer using the `yuzuha-audio` plugin on the Lavalink server.
See installation, methods, and limits in [MUSIC.md](MUSIC.md).

TTL, `userFor`, and declarative transactions are described in
[STORAGE.md](STORAGE.md). Optional logs and correlation live in
[OBSERVABILITY.md](OBSERVABILITY.md).

## Scheduling

```ts
const id = await ctx.scheduler.add({
  guildID: ctx.requireGuild(),
  channelID: ctx.message.channelID,
  authorID: ctx.authorID,
  command: 'status',
  input: '',
  due: Date.now() + 60_000,
  interval: 24 * 3_600_000, // opcional
});

await ctx.scheduler.cancel(id);
const tarefas = await ctx.scheduler.list();
```

The scheduler is persisted in the store, starts with `login`, and stops on `destroy`.
Each task is atomically claimed before execution; the default retry policy is
30 seconds and up to five attempts. Repeating tasks advance their due time without
accumulating missed runs. Use `scheduler: false` to disable it or inject a
custom instance via `scheduler`.

```ts
const id = await ctx.scheduler.add({
  guildID: ctx.guildID, channelID: ctx.message.channelID, authorID: ctx.authorID,
  command: 'lembrete', input: 'reunião', due: Date.now() + 60_000,
  maxAttempts: 3, retryDelayMs: 10_000, retryBackoff: 2,
});
await ctx.scheduler.pause(id);
await ctx.scheduler.edit(id, { input: 'reunião da equipe', interval: null });
await ctx.scheduler.resume(id, Date.now() + 120_000);
```

`interval: null` removes repetition. Pausing preserves the due time; resuming may
set a new one and resets the attempt counter. Changes to already-claimed tasks
fail with `SCHEDULE_RUNNING`. `maxAttempts` accepts 1–100,
`retryDelayMs` accepts 1–604800000 ms, and `retryBackoff` accepts 1–10. Exponential
backoff is capped at seven days. Fields are optional and compatible with schema 2.

Guards and failures after moderation has been applied, even with `record: false`, are terminal.
Earlier operational failures are retried. `ScheduleExecutionError(false)`
lets you signal terminal failures in custom callbacks. Tasks interrupted
by a process crash can be recovered: use idempotent commands; the remote API
and the store do not form a distributed transaction.

```ts
const falhas = await ctx.scheduler.failed();
const historico = await ctx.scheduler.history();
if (falhas[0]?.retryable) await ctx.scheduler.retry(falhas[0].id, Date.now() + 60_000);
```

The retry ID is the history entry ID. By default, 1000 executions are retained,
with snapshot, result, timestamps, and error code. Guards and moderation effects
refuse manual retry. Heartbeat keeps the lease on long-running tasks, and maintenance
failures reach hooks; see limits in [STORAGE.md](STORAGE.md).

## HTTP

```ts
const resposta = await ctx.http.request({
  method: 'GET',
  url: 'https://api.exemplo.com/itens',
  headers: { Accept: 'application/json' },
});
const dados = JSON.parse(resposta.body) as unknown;
```

`ctx.http` is an `HttpService` with a 5s timeout, a 1 MB limit, and private/loopback/metadata
hosts blocked by default. The allowlist, timeout, size limit, and
`fetch` implementation are configurable:

```ts
import { HttpService, Yuzuha } from 'yuzuha';

const http = new HttpService({
  timeoutMs: 10_000,
  maxBytes: 2_000_000,
  allowedHosts: ['api.exemplo.com'],
});

const bot = new Yuzuha({ prefix: '!', http });
```

Redirects are followed manually and revalidated against the same policy.
`Authorization`, `Proxy-Authorization`, and `Cookie` credentials are stripped
when the destination changes origin. For images and other binaries, use
`ctx.http.requestBytes({ method: 'GET', url })`: the return value is
`HttpResponse<Uint8Array>`, with the same network, size, and timeout controls.
`http: false` disables the service and makes `ctx.http` throw `NATIVE_UNAVAILABLE`.

## Offline testing with mocked resources

```ts
import { mockResources } from 'yuzuha/testing';

const users = {
  async user(id: string) {
    return { id, username: 'ana', displayName: 'Ana', bot: false,
      avatarURL: null, bannerURL: null, createdTimestamp: 0 };
  },
};

const resources = mockResources({ users });
```

`mockResources` fills omitted areas and methods with an implementation that
throws `NATIVE_UNAVAILABLE` when called. Override only the methods exercised;
private fields and the implementation's `this` binding are preserved. This helper does not replace the real SDK:
integration tests still need their own fixtures.

## Per-command checks and middleware

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'status',
  checks: [ctx => ctx.guildID !== '' || 'Use em um servidor.'],
  middleware: [async (ctx, next) => {
    const inicio = performance.now();
    await next();
    console.log(ctx.command.name, performance.now() - inicio);
  }],
  async run(ctx) {
    await ctx.reply('Operando.');
  },
});
```

A check may be asynchronous. `false` denies execution; a string denies with
that message — both produce a `GuardError` with reason `CHECK_FAILED`. `true` or
`undefined` continue. Checks run after preparation (permissions, arguments, and
cooldown) and before global and local middleware. Declarative cooldowns and
`ctx.cooldown(...)` populate `GuardError.remainingMs` in milliseconds,
allowing custom handling in `hooks.onCooldown` and `hooks.onDenied`.

### Cooldown with scopes, multiple uses, and bypass (`CooldownOptions`)

In addition to `string | number` (which preserves the default key per guild, channel, author,
and command), `Command.cooldown` and `ctx.cooldown(options, message?)` accept
`CooldownOptions`:

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'relatorio',
  cooldown: {
    duration: '30s',
    scope: 'guild',
    uses: 3,
    bypass: ctx => ctx.authorID === '1',
  },
  async run(ctx) {
    await ctx.reply('Relatório gerado.');
  },
});
```

- `scope` (`CooldownScope`): when omitted, uses `[guildID, channelID, authorID, commandName]`;
  `'user'` isolates by author across all channels/guilds; `'channel'` shares
  the window within the channel; `'guild'` shares it within the guild (falling back to
  `channelID` in DMs); `'global'` applies a single global window to the command.
- `uses`: positive integer (default `1`) specifying the number of executions allowed in
  the fixed window `[start, start + durationMs)`.
- `bypass(ctx)`: synchronous or asynchronous function; when it returns `true`, it skips the
  cooldown without consuming a window use. In subcommands, each level of the `lineage`
  evaluates its own `scope`, `uses`, and `bypass`. Invalid options throw
  `YuzuhaError` with code `COMMAND_METADATA`.
`ctx.assert(condition, message)` throws `GuardError` to deny inside a handler. To narrow types in
TypeScript, import `assert` from `yuzuha`, as in the data example above;
`ctx.assert` provides the same runtime denial without static narrowing.

Middleware uses `await next()` to continue and may omit it to stop.
It runs in registration order, unwinding in reverse order on return.
Repeated calls to `next()` are errors. Global middleware from `bot.use` and from
plugins remains available.

## Cancellation and shutdown

`ctx.signal` receives the bot's shutdown signal. HTTP and collectors accessed
through context combine this signal with any additional per-call signal, ending
waits and removing listeners. HTTP returns `EXECUTION_ABORTED`; timeout remains
`HTTP_TIMEOUT`. The runtime checks for cancellation between evaluations and `$try`
does not catch it. Use it in your own operations that
accept `AbortSignal`, or check it during long-running work. Cancellation is
cooperative: it does not roll back an already-confirmed moderation action nor automatically
interrupt every Promise. The bot awaits tracked work before shutting down.

## Typed events and async errors

For handlers that need context services — state, moderation, authorized resources,
HTTP, or Canvas — on any SDK `ClientEventName`, use
`bot.contextEvent` (or `defineContextEvent` in plugins with `contextEvents`):

```ts
bot.contextEvent({
  event: 'guildMemberAdd',
  channelID: '1234567890',
  async run(ctx, membro) {
    const card = ctx.canvas.create(900, 260, { background: '#101722' })
      .text(`Bem-vindo, ${membro.displayName}!`, {
        x: 36, y: 40, maxWidth: 820, fontSize: 38, minFontSize: 24, weight: 700,
      });
    await ctx.canvas.send(card, { name: 'boas-vindas.png' });
  },
});
```

`adaptClientEvent` defensively normalizes `guildID`, `channelID`, `userID`,
`userName`, `userBot`, `messageID`, `content`, `oldContent`, `emoji`, and `message`
(when applicable) onto `ctx.event`, in addition to exposing the frozen original tuple on
`ctx.eventArgs` and the typed `...args` parameters of `ClientEvents[K]`. `ignoreBots`
(`true` by default) skips events whose actor was identified as a bot; `channelID`
and `actorID` override the default output channel and the principal used in `ctx.data.user`
and `ctx.resources` authorization. The default channel for `ctx.send` and `ctx.canvas`
comes from `channelID` or the event's normalized channel; events without a channel require
passing one explicitly. See [CANVAS.md](CANVAS.md) for installation, formats, and examples.

With `bot` created, register listeners using SDK event names:

```ts
import { defineEvent } from 'yuzuha';
import { Events } from 'yuzuha/sdk';

bot.once(Events.Ready, () => {
  console.log('Conectado.');
});

bot.event(defineEvent({
  event: Events.GuildMemberAdd,
  async run(membro) {
    console.log(`${membro.displayName} entrou em ${membro.guild.name}.`);
  },
}));
```

Each event's parameters are inferred from the SDK. `Events.Ready`, for example,
takes no arguments. Handlers receive the native objects, not a
`CommandContext`. To send messages, use the client or your own service.

`bot.on(evento, handler)` and `bot.once(evento, handler)` accept synchronous
or asynchronous functions. `bot.off(evento, handler)` removes subscriptions for that callback;
keep its reference to remove it later. A `defineEvent` definition can
use `once: true` and be passed to `bot.event` or a plugin.

The framework forwards exceptions and rejections to `onError`, tracks running
handlers, and removes their listeners on shutdown. Events do not have a command
context in that error callback. Handlers may run concurrently;
the client's `emit` does not await their Promises. Use `bot.signal` in listener
operations that accept cancellation.

Gateway errors emitted on `Events.Error` and `Events.ShardError` also reach
`onError(error)` without a command context, even without a consumer listener.
When the SDK emits both events for the same shard failure, the framework reports it
once. Without `onError`, the default handler writes the error to
`console.error`; `destroy()` awaits pending reports before finishing.

Listeners registered directly on `bot.client.on` remain under the consumer's
lifecycle and error handling. Prefer `bot.on` when you want the handling
provided by Yuzuha.

## Plugins that group capabilities

```ts
import { defineCommand, defineEvent } from 'yuzuha';
import { Events } from 'yuzuha/sdk';

bot.plugin({
  name: 'utilidades',
  commands: [defineCommand({
    name: 'ping',
    async run(ctx) {
      await ctx.reply('Pong!');
    },
  })],
  events: [defineEvent({
    event: Events.Ready,
    once: true,
    run() {
      console.log('Utilidades carregadas.');
    },
  })],
});
```

The same plugin can include `functions` and `middleware`. Functions become
available to validate scripts of its commands. Duplicate plugin names,
command/function conflicts, and invalid events are rejected before
registering the plugin's capabilities.

Native commands and `code` commands share the same registry: names and aliases
cannot compete for the same space. Commands with `code` and script events
require an installed engine: `engine: functions()` in options or `bot.useEngine(...)`.
Plugins do not constitute a JS/TS sandbox;
their code runs with the normal permissions of the Node process.

The [framework reference](FRAMEWORK.md) details directory loading,
reloading, global middleware, and composition with script functions.

## Subcommands, flags, and help

A tree in `subcommands` organizes commands without requiring routing in the handler.
The group below accepts `!config prefixo ?` and the alias `!cfg prefixo ?`:

```ts
import { arg, defineCommand } from 'yuzuha';

export const config = defineCommand({
  name: 'config',
  aliases: ['cfg'],
  guildOnly: true,
  permissions: ['ManageGuild'],
  subcommands: [defineCommand({
    name: 'prefixo',
    description: 'Salva o prefixo deste servidor.',
    args: { valor: arg.text().min(1).max(10).required() },
    flags: { confirmar: arg.boolean().alias('c').default(false) },
    examples: ['!config prefixo ? --confirmar'],
    async run(ctx) {
      if (!ctx.flags.get('confirmar')) {
        await ctx.reply(`Prefixo proposto: ${ctx.args.get('valor')}. Use --confirmar para salvar.`);
        return;
      }
      await ctx.data.guild.set('prefix', ctx.args.get('valor'));
      await ctx.reply('Prefixo salvo.');
    },
  })],
});
```

Saving the prefix does not change a static configuration. To use that value in
routing, configure the bot's `prefix` function to read from the store.

Groups do not declare `args` or `flags`; each leaf defines the input it receives.
Aliases are unique among siblings, case-insensitively.
Guild restrictions (`guildOnly`), owner (`ownerOnly`), development guilds
(`devOnly`), author/bot permissions, checks, middleware, and
cooldowns on groups continue to apply to children. HTTP policies can only narrow
ancestor policies. Registration and reloading validate the entire tree before
replacing commands.

Flags use the same types, choices, default values, and validators as `args`:

```ts
export const aviso = defineCommand({
  name: 'aviso',
  args: { membro: arg.user().required() },
  flags: {
    motivo: arg.text().alias('m').required(),
    prioridade: arg.string().choices(['normal', 'alta']).default('normal'),
    silencioso: arg.boolean().default(false),
  },
  examples: ['!aviso @membro --motivo "spam no chat" --silencioso'],
  async run(ctx) {
    const motivo: string = ctx.flags.get('motivo');
    const prioridade: 'normal' | 'alta' = ctx.flags.get('prioridade');
    const silencioso: boolean = ctx.flags.get('silencioso');
    await ctx.reply(`${ctx.args.get('membro')}: ${motivo} (${prioridade}, ${silencioso})`);
  },
});
```

- Values accept `--motivo texto`, `--motivo=texto`, or `-m texto`.
- Quotes group values with spaces, including `--motivo="spam no chat"`.
- A boolean flag without a value means `true`; use `--silencioso=false` for `false`.
- `--` ends flag parsing; the rest becomes positional input.
- Negative numbers remain valid as numeric values.
- Unknown, repeated, or missing-value required flags are rejected before the handler.
- Commands without flag declarations preserve their positional input.

`bot.help()` maintains the catalog of visible commands.
`bot.help('aviso', '!')` and `bot.help('config prefixo', '!')` show usage,
arguments, flags, choices, defaults, examples, and available subcommands; `helpRenderer` in `YuzuhaOptions` lets you customize this formatting while preserving filtering of `hidden` items.
Input errors append the expected usage. `hidden` omits commands from help;
this does not replace authorization. The metadata is also included in the JSON output of
`yuzuha check`; see [CLI.md](CLI.md).

## Authorization, batching, and streaming

`ctx.resources.roles`, `channels`, and `webhooks` share author and bot permission
checks with scripts. Direct access via `bot.resources` or
`bot.client` continues using the bot's authority. See rules and limitations
in [PARITY.md](PARITY.md) and port changes in
[VERSIONING.md](VERSIONING.md).

`bot.scriptEvent` and `plugin.scriptEvents` add script events with their own
context; native events continue receiving the original SDK objects.
Cron with timezones and retry/concurrency, streaming/multipart HTTP, and state
maintenance have dedicated guides:

- [Events](EVENTS.md): partial payloads, authorization principal, and shutdown.
- [Scheduler](SCHEDULER.md): expressions, timezone, delays, and claims.
- [HTTP](HTTP.md): limits, signals, and per-command policies.
- [Storage](STORAGE.md): cursor-based cleanup, statistics, and backup/restore.
- [CLI](CLI.md): linting, catalogs, and offline JSON scenarios.
