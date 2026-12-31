# Events in function mode

`bot.scriptEvent` registers scripts for Fluxer.js's normalized payloads.
Registering one enables function mode on demand and compiles the script before
installing the listener. It does not log in, nor does it fetch messages or
members to fill in fields that were not included in the event.

```ts
import { Yuzuha } from 'yuzuha';

const bot = new Yuzuha();
bot.scriptEvent({
  event: 'guildMemberAdd',
  channelID: '123456789012345678',
  code: 'Olá <@$eventUserID>!',
});
```

`bot.scriptEvent` accepts every safe SDK `ClientEventName` (74 events). The only
exclusions are `debug` — the gateway's internal log, which has no stable
contract and may contain session IDs and resume URLs — and
`webauthnCredentialsUpdate`, which carries authentication material. Both remain
available through `bot.on` and `bot.contextEvent`; see
[NATIVE.md](NATIVE.md#typed-events-and-async-errors).

The 92 script events include 74 client events, 8 from the voice driver and
10 [Gateway events](https://docs.fluxer.com/gateway/events/) outside ClientEvents.
The adapter keeps a single dispatch listener while those handlers are active.
Batch votes have no implicit actor.

- `voiceJoinQueued`, `stageInstanceCreate`, `stageInstanceUpdate`, `stageInstanceDelete`, `stageCountsUpdate`, `stageVoiceStatesSync`, `stageAudienceListUpdate`
- `voiceReady`, `voiceDisconnect`, `voiceError`, `voiceServerLeave`, `voiceSpeakerStart`, `voiceSpeakerStop`, `voiceStageJoinQueued`, `voiceConnectionMigrate`
- `messagePollVoteAdd`, `messagePollVoteRemove`, `messagePollVoteAddMany`, `messagePollVoteRemoveMany`
- `guildSoundboardSoundCreate`, `guildSoundboardSoundUpdate`, `guildSoundboardSoundDelete`, `guildSoundboardSoundsUpdate`, `soundboardSounds`, `voiceChannelEffectSend`

| Option | Behavior |
|---|---|
| `event` | Any event listed in [Families and payloads](#families-and-payloads) |
| `code` | Script compiled at registration; functions must already be registered |
| `channelID` | Destination for automatic output; replaces the original channel for that output |
| `actorID` | Fixed principal for authorization and user data scope; defaults to the event's user |
| `ignoreBots` | `true` by default; ignores events whose user was identified as a bot |
| `once` | Removes the listener on the first raw SDK occurrence, even when `ignoreBots` discards that occurrence |
| `http` | Restrictive network policy for the handler, in the same format as a command's policy |

The definition object is copied at registration. Listener executions run
concurrently: one handler finishing does not block the event's other handlers.

## Fields and partial messages

| Function | Returns |
|---|---|
| `$eventName` | Event name |
| `$eventUserID` | ID of the member, known author or reacting user |
| `$eventGuildID` | Server, when available |
| `$eventChannelID` | The event's original channel, when available |
| `$eventMessageID` | Message involved, when available |
| `$eventContent` | Known message content |
| `$eventOldContent` | Known previous content in `messageUpdate` |
| `$eventEmoji` | Unicode, or `name:id` for a custom emoji |
| `$eventData[path?;default?]` | Normalized, redacted payload; dotted path with indexes, e.g. `old.name` or `reactions.0.emoji.name` |

Missing values return `null`, including authors of uncached messages. Text
interpolation turns `null` into empty text; an argument made up solely of the
function keeps the typed value. In plugin JS functions, `ctx.event` holds this
metadata as an immutable object. These `$event*` functions reject regular
command contexts.

`$eventData` with no arguments returns the whole object (a copy; the original is
immutable). A missing path returns the default or `null`; only own keys are
read, so `__proto__` and `constructor` count as missing. A malformed path, such
as `a..b`, raises an error. Lists are capped at 100 items and come with a
`<lista>Count` field holding the total received; strings are capped at 4000
characters. Dates become ISO-8601 and unknown nested fields become `null`.

## Families and payloads

The actor (`$eventUserID` and the authorization principal) is the user
identified by the event. Without a user, the principal is empty and functions
that require author permissions refuse with a guard, unless you set `actorID`.
Events without a channel (server, gateway, bulk presence, user) require
`channelID` or `$sendMessage` with an explicit channel to produce output.

| Family | Events | `$eventData` | Actor |
|---|---|---|---|
| Gateway | `ready`, `resumed`, `error`, `shardReady`, `shardResumed`, `shardReconnecting`, `shardDisconnect`, `shardError`, `shardingRequired` | `{}`, `shardID`, `code`, `numShards`, `error.{name,message,code}` | none |
| Messages | `messageCreate`, `messageUpdate`, `messageDelete`, `messageDeleteBulk` | `message` or `old`/`new` with `id`, `channelID`, `guildID`, `authorID`, `content`, `partial`; bulk: `ids`, `count`, `messages` | known author |
| Reactions | `messageReactionAdd`, `messageReactionAddMany`, `messageReactionRemove`, `messageReactionRemoveAll`, `messageReactionRemoveEmoji` | `messageID`, `channelID`, `guildID`, `emoji`, `user`, `member`, `message`, `reactions` | reacting user |
| Servers | `guildCreate`, `guildAvailable`, `guildUnavailable`, `guildUpdate`, `guildDelete`, `guildCountsUpdate`, `guildHealthUpdate`, `guildAuditLogEntryCreate` | `guild` or `old`/`new`; `counts`; audit log with `actionType`, `userID`, `targetID`, `reason`, `options` and scalar `changes` | audit log executor |
| Channels and threads | `channelCreate`, `channelUpdate`, `channelDelete`, `channelPinsUpdate`, `channelRecipientAdd`, `channelRecipientRemove`, `channelMemberCountsUpdate`, `threadCreate`, `threadUpdate`, `threadDelete`, `threadListSync`, `threadMemberUpdate`, `threadMembersUpdate`, `threadMemberListUpdate`, `forumUnreads` | `channel` or `old`/`new` with `id`, `name`, `type`, `guildID`, `parentID`, `ownerID`; thread members with `threadID`, `userID`, `flags` | recipient or thread member |
| Members and moderation | `guildMemberAdd`, `guildMemberUpdate`, `guildMemberRemove`, `guildMembersChunk`, `guildBanAdd`, `guildBanRemove` | `member` or `old`/`new` with `id`, `user`, `nick`, `joinedAt`, `communicationDisabledUntil`; ban with `user`, `reason`, `expiresAt` | member or banned user |
| Roles and expressions | `guildRoleCreate`, `guildRoleUpdate`, `guildRoleDelete`, `guildEmojisUpdate`, `guildStickersUpdate` | `role` with `permissions` as a string; `roleID`; `emojis`, `stickers` | none |
| Voice | `voiceStateUpdate`, `voiceStateAck`, `voiceServerUpdate`, `voiceStatesSync`, `entranceSoundPlay`, `voiceSignal` | `state` with `guildID`, `channelID`, `userID`, `mute`, `deaf`, `selfMute`, `selfDeaf`, `suppress`, `selfVideo`, `selfStream`, `nick`; server: `guildID`, `channelID`, `hasEndpoint`, `redacted` | voice user |
| Presence and user | `presenceUpdate`, `presenceUpdateBulk`, `typingStart`, `userUpdate`, `userConnectionsUpdate`, `operatorPassUpdate` | `presence` with `status`, `activities`, `customStatus`; `user`; `connections` with `type`, `name`, `verified`; `operatorPassUpdate` only exposes `redacted` | user; `userUpdate` is the bot itself and is ignored by `ignoreBots` |
| Invites and webhooks | `inviteCreate`, `inviteDelete`, `webhooksUpdate` | `code`, `guildID`, `channelID`, `inviter`, `uses`, `maxUses`, `maxAge`, `temporary`, `expiresAt` | inviter |

### Redaction

Scripts never receive `token`, `endpoint`, `connection_id` or `e2ee_key` from
`voiceServerUpdate`; `session_id`, `connection_id` or `viewer_stream_keys` from
voice states; `from` or `data` from `voiceSignal`; offers, prices or other
`operatorPassUpdate` fields; internal IDs or tokens of user connections; or raw
SDK objects. `$eventData` is built from an allowlist of fields, so a new SDK
field only shows up after it has been added and tested. `ctx.eventArgs` still
holds the original objects, for plugin JS functions only.

`$reply` works in `messageUpdate` with a full message and in reactions when the
SDK provided a full cached message. It replies to the original message, even
when `channelID` sets another destination for automatic output. Member events,
deletions and partial messages refuse `$reply` with a guard.

To send without a full message, specify a channel explicitly:

```text
$let[id;$sendMessage[123456789012345678;Saiu: $eventUserID]]
```

`$sendMessage` returns an ID; `$let` consumes that return value so it is not
sent again as automatic output. The rest of the script's text goes to the
configured `channelID` or to the event's known channel. Output with no known
destination produces a guard. User content is still data: returning
`$eventContent` with text such as `$ban[...]` does not execute that text.

## Permissions and plugins

The moderation services and authorized resources use the principal set in
`actorID` or the event's user. There is no automatic fallback to the bot: a
deletion event without a known author does not gain another user's permissions.
Use `actorID` to declare a fixed principal in automations; permissions,
hierarchy, reasons and cases are still checked by the same services.
Guards, limits and `PartialModerationError` escape `$try`.

Plugins can register functions, commands, native events and script events:

```ts
bot.plugin({
  name: 'entrada',
  scriptEvents: [{
    event: 'guildMemberAdd',
    channelID: '123456789012345678',
    code: 'Entrou: $eventUserID',
  }],
});
```

The plugin's own functions are available while its scripts compile. All
commands and events are validated in staging: a validation or compilation
failure prevents that plugin's functions, commands and listeners from being
installed.

## Errors and shutdown

Runtime errors reach `onError(error, ctx)` with `ctx.event`. The optional logs
emit `event.start` and `event.finish`, with correlation and duration; see
[OBSERVABILITY.md](OBSERVABILITY.md).

`destroy()` removes the listeners and aborts the signal of active executions.
Called from outside a handler, it waits for draining; inside the handler itself,
it acknowledges the request and completes shutdown after the handler returns,
just as in native commands. Stores you provide remain your responsibility.

Offline validation uses instances of the SDK payloads and `MockTransport`, with
no token, gateway connection or real actions. See the distinction between native
events and script wrappers in [PARITY.md](PARITY.md).

The normalizer preserves `reaction.guildId` and `PartialMessage.authorId` when
the corresponding objects are not cached. A known ID does not provide a name or
bot status: `userName` stays `null` and `userBot` stays `false`, and
`ignoreBots` only discards users identified as bots. When not even the author ID
is available, the user data scope and operations that require the author's
authorization refuse with a guard before querying members. Global and server
data, as well as an explicit `userFor(id)`, remain available in the appropriate
scope.

## Gateway errors

Beyond script errors, the bot forwards the client's `Events.Error` and
`Events.ShardError` to `onError(error)`, without `ctx`. A shard failure emitted
on both events is reported only once. With no callback configured, the
framework uses `console.error`. Shutdown waits for pending reports; see also
[native events](NATIVE.md#typed-events-and-async-errors).
