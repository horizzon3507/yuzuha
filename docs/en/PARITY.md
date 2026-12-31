# Coverage and compatibility

Pinned reference: **@fluxerjs/core 3.5.0**, installed and inspected in this release.
Primary sources: [Fluxer.js repository](https://github.com/fluxerjs/core) and
[documentation](https://fluxer.js.org). Yuzuha is an independent project.

The product is the native framework built on top of Fluxer.js. The function mode column is
optional and covers commands written in Yuzuha's `$function[arguments]`
syntax. Both modes use the same context and the same services.

## What parity means

The SDK matrix classifies **1,001 of 1,001 in-scope items** across 1,945 IDs.
It maps 465 directly and 536 through equivalent operations. It excludes 944,
with zero pending IDs. The registry has **513 canonical functions**.
The [HTTP client](FLUXER-API.md) has its own scope and tests.
These counts do not measure every argument, response or permission.

The [automated matrix](PARITY-MATRIX.md) inventories exports (including types),
non-private own class members, and events from the `*Events` contracts of
`@fluxerjs/core`, `builders`, `types`, `voice`, `sharding`, `sharding-redis`,
`rest`, `ws`, `collection`, and `util`. Inherited members are listed on their origin export. Re-exports
across different packages have distinct IDs and are counted separately.

The coverage source is `scripts/parity/{pure,resources,entities,events,voice}.jsonl`:
one JSON object per line, identified by `@pacote#Export.membro`,
`@pacote#Export.static:membro`, or `@pacote#ContratoEvents:evento`. Each ID has
`area`, `status`, and `note`, plus:

| Status | Fields and meaning |
|---|---|
| `function` | `functions`: registered `$...` names that reach the operation |
| `equivalent` | `functions`: existing composition; `note` explains the equivalence without requiring mutable SDK objects |
| `excluded` | `reason`: internal, credentials, lifecycle, eval, raw-transport, or data-only |
| `pending` | `area`: pure, resources, entities, events, or voice; safe implementation still missing |

**Function-mode safe coverage** = `(function + equivalent) / (function +
equivalent + pending) × 100`. Erased types, class identities, and exclusions
are excluded from the denominator. Runtime constants are not automatically
data-only: they require function access or remain pending. The percentage measures
operations/lines, not tests or completeness of optional parameters.

We exclude login/destroy/emit, instance constructors/factories and iterators,
`_patch`, private/internal fields, raw ws/REST/Routes, broadcastEval/eval, and
credentials/sudo secrets in scripts. Public entity data is not
excluded merely due to missing normalization: it remains pending. Events with sensitive
data require explicit redaction; WebAuthn authentication is excluded.
Trusted JS/TS retains access to the SDK without expanding script authority.

Among entities, `Guild.delete` and `GuildManager.delete` are excluded under
`lifecycle`: deleting a guild is irreversible and exceeds script authority.
`UserManager.sweep` is under `internal`, as native cache maintenance.
`DMChannel.purgeMessages` is under `credentials`: in SDK 3.5.0 it only operates on
personal notes (type 999), which depend on a user session. The authorized
resource already rejects that channel; we do not expose session/sudo to work around it.
`$bulkDeleteMyMessages` instead uses deletion restricted to the bot's own messages
within a window of up to 100 messages in the guild, requiring `ManageMessages` from both author and bot.

`npm run check` rejects unclassified, duplicate, or obsolete IDs, invalid status/area/
reason values, nonexistent functions, and events marked covered without adaptation.
Pending items are allowed during development. The mandatory release gate is
`node scripts/parity-matrix.mjs --check --release`, which requires **zero pending**.
`scripts/parity-areas.json` and `scripts/parity-equivalents.json` preserve the
historical native catalog; they are not the source of semantic script coverage.

### Adding a function and updating the contract

1. Pick the pending ID in the area's JSONL file and define arguments, return value,
   partial/DM context, authorization, limits, cancellation, and partial failures.
2. Use `defineFunctions` in `src/functions/builtins/*.ts`; include any new module in
   `src/functions/builtins/index.ts`. Reuse `ctx.resources`/services; if an operation is
   missing, extend the port, adapter, authorization, and mocks—not raw SDK access.
3. Test offline for normal, empty, error, and permission-denied paths; moderation
   also tests author/bot/hierarchy/partial-failure paths. Events require adaptation
   in `src/framework/script-events.ts` and normalized context, not just `$eventName`.
4. Update **the existing line** to `function` or `equivalent`, list `$...`
   names, and explain the route/composition in `note`. Append a line only
   for a new ID. Do not duplicate IDs or reorder files: parallel PRs edit
   only their own area. New exclusions require reviewing the justification.
5. Run `npm run docs:generate` and `npm run check`; for package/CLI changes,
   also run `npm run smoke:package`. Do not edit the generated matrix by hand.

`yuzuha/sdk` executes `export * from '@fluxerjs/core'` and preserves the public
exports of the package root and their types. `bot.client` is a real `Client`
instance; `SDK` at the Yuzuha root is a namespace of the same package. Native access
is not a partial reimplementation of the client.

Package subpaths and monorepo satellite packages are mirrored as well:
`yuzuha/sdk/client`, `yuzuha/sdk/errors`, `yuzuha/sdk/message`,
`yuzuha/sdk/cluster`, and `yuzuha/sdk/internal` map to `@fluxerjs/core/*`;
`yuzuha/sdk/types`, `yuzuha/sdk/types/routes`, `yuzuha/sdk/rest`,
`yuzuha/sdk/rest/request-manager`, `yuzuha/sdk/ws`, `yuzuha/sdk/builders`,
`yuzuha/sdk/collection`, and `yuzuha/sdk/util` re-export the corresponding packages, which
become direct dependencies of Yuzuha. `yuzuha/sdk/voice` and
`yuzuha/sdk/sharding` re-export the corresponding optional packages, requiring the peer
to be installed. The consumer test compares the exports of each `yuzuha/sdk*` subpath
against the corresponding installed package.

`@fluxerjs/sharding` declares `@fluxerjs/core` 3.5.0 as an exact peer.
`node scripts/sdk-contracts.mjs` compares the TypeScript symbols in all 17
ESM entry points. Pass the root of a second checkout with installed dependencies
to list added, changed and removed declarations, including overloads.

| Area | JS/TS via client/SDK | Function mode |
|---|---|---|
| Gateway, connection, heartbeat, and reconnection | Inherited from the SDK; `ctx.resources.gateway.fetchMembers` awaits member chunks and raw requests (`request*`, thread subscriptions, per-shard sends) go through the same resource | Via bot startup |
| Events | `bot.on/once/off`, `bot.event`, `bot.contextEvent` (any `ClientEventName` with `EventContext` and `adaptClientEvent`), `bot.scriptEvent`, and `bot.client.on` | Every safe SDK event, with redacted payload in `$eventData`; `debug` and WebAuthn are native-only |
| Messages and replies | Full SDK API | reply, sendMessage, editMessage, deleteMessage, fetchMessage, messages with cursors, pin/unpin, pinnedMessagesPage, dm, forward, searchMessages, searchMessagesAdvanced, and preloadMessages |
| Reactions and collectors | SDK API; `awaitMessage`, `awaitReaction`, and `collectMessages`/`collectReactions` streams as `AsyncIterable` with synchronous `filter` and full `IncomingMessage` metadata | react, removeReaction, clearReactions, reactionUsers, reactionUsersPage, awaitMessage, awaitReaction, confirm, and declarative collectMessages/collectReactions batches |
| Embeds and attachments | SDK builders, sendBytes, and sendAttachments | Full embeds (author, link, timestamp, fields, alt text, and footer with icon), up to 10 embeds, authorized send options, URL/base64 attachments, and multiple attachments; normalized reading in `$fetchMessage` |
| Members, roles, channels, and permissions | SDK API and `ctx.members` | User/member, full profile, live counts, nickname, roles, link channels, announcements, position, categories, and overwrites |
| Ban, kick, timeout, unban, and voice moderation | SDK + `ctx.mod` and `ctx.moderate` | Simple and mod* variants with cases, including move/mute/deafen |
| Guild, invites, webhooks, and expressions | SDK API and authorized helpers | guildFeatures, leaveGuild, editGuild, invites/vanity, cloning and mutations of emojis/stickers, createEmojisBulk; webhook CRUD and sending |
| Threads and forums | SDK API | Creation, editing, fetching, posts, members, threadMember, and paginated active/archived listings |
| Presence | `bot.setPresence`, `bot.rotatePresence`, `users.setPresence` (`PresenceInput` with `activities[]`, `customStatus`, and `afk`), and `client.user.setPresence` | setPresence, setStatus, and setActivity |
| Cache and presence | `ctx.resources.cache` (stats, limits, and sweeps), periodic `cacheSweepers` (`messages`, `members`, `users`), and SDK options | cacheStats, sweepCache, cascadeCache, and evictCachedChannel, for bot owners only |
| Authenticated user | `ctx.resources.self` (fetch, guilds, leave, and purge with sudo verification) | selfUser, selfGuilds, selfLeaveGuild, and deleteMyMessages without accepting sudo secrets; setPresence, setStatus, setActivity, and leaveGuild |
| Instance and application | `ctx.resources.instance` (describe, gatewayInfo, application, oauthApplications, emoji/sticker metadata, resolveEmoji); `discovery` in `YuzuhaOptions`/`defineConfig`, `Yuzuha.fromDiscovery`, `Client.fromDiscovery`, and injected client | instanceInfo, gatewayInfo, applicationInfo, and oauthApplications for bot owners without clientSecret; emojiMetadata, stickerMetadata, and resolveEmoji |
| Voice audio | `bot.voiceStates` / `ctx.voiceStates` (`VoiceStateTracker`) for voice states; `FluxerVoice` over optional `@fluxerjs/voice`; Lavalink v4 with audio plugin, `FluxerLavalinkBridge`, editable queues, and recovery in `yuzuha/music` | `$voiceState`, `$voiceMembers`, `$voiceJoin`, and voice controls; `$musicPlay`, `$musicSearch`, queue, pause, seek, and declarative filters with authorization; raw media remains native. See [Music and voice](MUSIC.md) |
| Sharding | `bot.shard`, `ctx.shard`, `shardIdForGuild`, leader scheduler by default, and `yuzuha/sdk/sharding` over `@fluxerjs/sharding` (optional peer) | shardInfo, shardIdForGuild, botReadiness, and gatewayStatus; queries only |
| Cluster/subpaths | `YuzuhaCluster` and `YuzuhaClusterEvents` over `ClientCluster`; `yuzuha/sdk/cluster` and other `yuzuha/sdk/*` subpaths mirror `@fluxerjs/core/*` and satellite packages | clusterInfo for bot owners, without process control |
| State and cases | `ctx.data`, TTL, userFor, cross-key transaction, and stores | Variables, TTL, increments, lists, cases, and dataTransaction with declarative operations |
| Scheduling | `ctx.scheduler`, cron/timezones, bounded concurrency, history, heartbeat, and controls | schedule, scheduleEvery, scheduleCron, controls, history, re-execution, and retry with jitter |
| HTTP | `request`, `requestBytes`, `stream`, `multipart`, `withPolicy`, and cancellation | `$http`, `$httpJson`, `$httpMultipart`, and image downloads with per-command network policy |
| CLI, plugins, commands, and middleware | Yuzuha-native features; lint/catalogs/scenarios and data maintenance | 513 canonical functions; script commands and script events |
| Card composition | `ctx.canvas`, `yuzuha/canvas` (in-process napi), and `yuzuha/canvas/card` (isolated builder), with optional peer `@napi-rs/canvas`; sending through context | 12 `$canvas*` functions for private per-execution scenes; sending without automatic return |

Yuzuha's native layer — the primary path — adds argument and flag schemas
with inference, subcommands, detailed help, per-command checks and middleware, events with error
forwarding, and plugins that group commands and events. The same resource contracts serve scripts
and native commands, and `ctx.scheduler`/`ctx.http` expose scheduling and networking without
duplicating rules. See the [native guide](NATIVE.md) and the
[gaps inventory](functions/FUNCTION-GAPS.md), which separates missing wrappers from
features already accessible in the SDK.

Canvas is a composition module with a builder, images, text, and shapes. It does not
transform existing images like `yuzuha/images`/Sharp: use [CANVAS.md](CANVAS.md)
to create cards and [IMAGES.md](IMAGES.md) to resize, convert, or
apply transformations to image bytes.

`createTestBot`, in `yuzuha/testing`, facilitates native tests over mocks with a
controllable clock; it does not connect to the gateway. The JSON scenarios of `yuzuha test`
remain a declarative format for scripts. Projects generated by `init`
include a native test and use the npm dependency by default (`--local` is explicit).

The lockfile records the exact dependency tree. When upgrading the SDK, run the type,
adapter, JS/TS consumer, and export-parity tests before updating this table.

## Context resource authorization

Mutations on `ctx.resources.roles`, `channels`, `webhooks`, and `expressions` go through the same
service in JS/TS commands and in scripts. Roles require `ManageRoles` from both author and bot,
hierarchy over the role and member, `@everyone` protection, and a known
`managed: false` metadata value. Permissions granted by a role or overwrite must
be available to both actors. SDK 3.5.0 does not expose a managed-role flag on
`Role`/`APIRole`; the adapter reports `false` when that field is
absent. Custom resources must supply that boolean explicitly.

Channels and categories must belong to the context's guild. Editing, deletion,
slowmode, position, and category require effective `ManageChannels` on the channel; creating
under a category checks that category's permissions. Overwrites require
local `ManageRoles`, target resolution in the guild, and hierarchy. Local
permissions come from `transport.member(guildID, userID, channelID)`.

Creating, listing, fetching, sending, reading messages (`fetchMessage`), editing, and deleting webhooks require
effective `ManageWebhooks` for both author and bot on the webhook's channel; when `webhooks.edit`
moves the webhook to another `channelID`, both also need effective `ManageWebhooks`
on the destination channel in the same guild. Even with a token,
the webhook must be queryable under the bot's authentication and belong to the
current guild. `users.auditLogs` requires `ViewAuditLog` from both author and bot in the
current guild and validates filters/cursors before querying the port. Creating, editing, deleting, and cloning emojis/stickers require
`ManageExpressions` from both author and bot in the current guild. `$createEmoji` checks
both before downloading, and the context revalidates before mutating.
`bot.resources` and `bot.client` preserve the direct authority of the
SDK; using them is an explicit decision of trusted native code.

In scripts, `$fetchWebhookMessage`, `$editWebhookMessage`, and
`$deleteWebhookMessage` obtain the token through the authorized resource; they neither accept
nor return the token. An explicit thread must belong to the webhook's channel
and also requires `ManageWebhooks` from both author and bot. Text edits do not parse
mentions. `$deleteMyMessages` requires bot owner and `ManageMessages` from both in the
current guild. If the instance requires sudo verification, the request fails:
scripts cannot supply a password, MFA, or WebAuthn.

Gateway member requests require `ManageGuild` from both author and bot and
cap the requested response at 100 members. Per-channel and unread requests
validate guild, visibility, and, for unreads, channel and post
history. `$subscribeThreads` also requires bot owner. `$collectMessages` and
`$collectReactions` operate in the current channel with declarative filters, up to 20
items and 30 seconds per call; they do not return raw SDK objects.

`messages.preload` accepts 1 to 100 IDs and returns the latest normalized message
per channel, or `null`. `expressions.createEmojisBulk` accepts 1 to 50 base64
images, capped at 10 MB decoded in total, and preserves the SDK's `success`
and `failed` lists. In context, bulk creation requires `ManageExpressions` from
both actors. Batches are validated in full before calling the SDK.

## Function mode contracts

The parser and runtime are Yuzuha implementations. Each function has its own signature,
return value, and limits, published in the generated reference:

- Uses `$function[argument;argument]`, nested functions, and interpolated text.
- Includes context and authorization functions: `$reply`, `$username`, `$onlyIf`, `$onlyPerms`,
  `$mentioned`, `$message`, `$let`, `$get`, `$ban`.
- Each function's contract is that of Yuzuha's catalog; matching names in other languages do not guarantee equivalence.
- Uses `$if[condition;then;else]`, with no `$endif` blocks in this version.
- Does not execute embedded JavaScript in scripts; JS functions are registered explicitly.
- Application commands, modals, and interactive components depend on Fluxer support and are not implemented in this version.
- `mentioned` is 1-based; `message` and `messageSlice` are 0-based.
- Embeds receive parts separated by `;`, preserving typed objects.
- Simple moderation also checks permissions and hierarchy; `mod*` functions
  add cases and set `$caseID`.

Property reads on `$user`, `$member`, `$guild`, and `$channel` accept
only normalized public fields. Unknown properties raise an error listing
valid fields; `null` and missing fields return an empty string, while objects and arrays
return JSON. `$channel` restricts reads to the current guild or the bot's own DM.
`$threadInfo[property;thread]` follows the same convention in the current guild,
including tags, archiving, counts, and bot membership.

When adapting a script, review each call in the generated reference at
[FUNCTIONS.md](functions/FUNCTIONS.md). Use the matrix above to separate script functions
from features accessible through the native SDK.

## Optional extensions and tooling

Music in 0.1.6 combines `FluxerVoice`, the Lavalink v4 control protocol, and
`FluxerLavalinkBridge`. Yuzuha's `yuzuha-audio` plugin provides the audio
output on the server; the bridge publishes it through the Fluxer SDK. Local integration uses
real Lavalink/plugin/decoder and synthetic audio, with simulated LiveKit publishing.
`MusicVoiceAdapter` remains an alternative for servers that implement
another compatible transport. See [MUSIC.md](MUSIC.md).

The VS Code extension provides autocomplete, hover, signatures, diagnostics, and
plugin JSON catalogs; the helpers live in `yuzuha/tooling`.
Optional logging and correlation are in [OBSERVABILITY.md](OBSERVABILITY.md).
The CLI includes textual linting, catalog export, and offline JSON scenarios.
The scheduler and networking have dedicated guides in [SCHEDULER.md](SCHEDULER.md) and
[HTTP.md](HTTP.md); statistics, cleanup, backups, and restoration are in
[STORAGE.md](STORAGE.md). Migration tools remain outside this version.
Validate live integration on a
test server before deploying a bot to production.

`yuzuha/images` provides optional transformations with Sharp; `yuzuha/canvas`
provides optional composition with `@napi-rs/canvas`. Shards are exposed on
`bot.shard` and `ctx.shard`, with process supervision via the optional peer
`@fluxerjs/sharding`, and multiple bots with distinct tokens in the same process are
supervised by `YuzuhaCluster`. See [IMAGES.md](IMAGES.md) and the [integrations audit](INTEGRATIONS.md).

The CLI also generates seven native JS/TS templates with dedicated offline tests;
`templates` lists the options with no configuration. These bot commands are not
new script wrappers and do not expand SDK parity. See [BOT-BASES.md](BOT-BASES.md).
