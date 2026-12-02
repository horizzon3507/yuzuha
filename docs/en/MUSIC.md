# Music and voice

Version 0.1.8 includes the music features prepared in 0.1.6: `FluxerVoice` for
native audio, a Lavalink v4 client, queues, and `FluxerLavalinkBridge`, which
streams audio from Lavalink to Fluxer. Import them from `yuzuha/music`.
You can also access the same JS/TS APIs through the declarative functions
described in **Function mode**.

| Integration | Audio connection | Features |
|---|---|---|
| `FluxerVoice` | Official `@fluxerjs/voice` package, including LiveKit | Join and leave, WebM/Opus, stop, and volume when the driver supports it |
| `LavalinkNode` + `MusicManager` + `FluxerLavalinkBridge` | `yuzuha-audio` plugin in Lavalink and the official voice package in the bot | Search, playlists, queue editing, looping, pause, seek, filters, events, and session and audio recovery |

The Yuzuha plugin extracts Opus frames from the player and delivers them as WebM
to the Fluxer voice SDK. Lavalink still handles pause, seek, filters, volume,
and track advancement. The audio stream is continuous between tracks and does
not depend on an end event from the voice SDK. Audio is published through the
Fluxer voice connection. See the [Lavalink bridge README](../../bridges/lavalink/README.md)
for server installation.

## Native Fluxer audio

```sh
npm install @fluxerjs/voice@^3.1.0
```

The dependency is optional: the module is imported only on the first call to
`join`, and the voice package handles the native requirements. Creating a bot
without voice does not download audio, log in, or initialize codecs.

```ts
import { Yuzuha } from 'yuzuha';
import { Client } from 'yuzuha/sdk';
import { FluxerVoice } from 'yuzuha/music';

const client = new Client();
const voice = new FluxerVoice(client);
voice.on('voiceError', (error, guildID) => {
  console.error(`Falha de áudio no servidor ${guildID}:`, error);
});
const bot = new Yuzuha({ client, voice });
```

In a native command, after checking the guild, channel, and permissions:

```ts
await ctx.voice.join(channelID);
await ctx.voice.play(ctx.requireGuild(), './musicas/faixa.webm');
ctx.voice.setVolume(ctx.requireGuild(), 80);
ctx.voice.stop(ctx.requireGuild());
await ctx.voice.leave(ctx.requireGuild());
```

Resolve `channelID` in the command. [native-voice.ts](../../examples/native-voice.ts)
shows the full guild, channel, and permission checks.
Treat the audio path as trusted operator configuration. The official driver also
accepts URLs and Node streams. Never use arbitrary message input as a file path.
To download a URL supplied by a user, apply the [HTTP](HTTP.md) policy and pass
a stream to the driver.

The SDK version examined supports WebM/Opus audio. A YouTube page URL is not an
audio stream. Your application is responsible for resolving and converting
sources. `play()` confirms that the stream is ready without waiting for the
entire track. SDK 3.1.0 does not expose a public end event for building a reliable
automatic queue. The Lavalink integration handles pause, seek, and automatic
queueing. Native volume accepts 0–200 when the connection implements `setVolume`.

`FluxerVoice` forwards subsequent errors to `voiceError`; preparation failures
also reject `play()`. The service keeps one connection per guild: call `leave()`
before joining another channel. `close()` waits for pending joins and leaves
the connections. The SDK still handles the voice connection timeout.

## Lavalink with audio on Fluxer

With JDK 17+ available in the checkout, run `npm run music:build-plugin`, copy
`bridges/lavalink/build/yuzuha-audio-0.1.8.jar` to the `plugins/` directory in
Lavalink 4.2.2, and restart the server. In the bot, install `@fluxerjs/voice@^3.1.0`
and configure:

```ts
import { FluxerVoice, FluxerLavalinkBridge, LavalinkNode, MusicManager } from 'yuzuha/music';

const voice = new FluxerVoice(client);
const audio = new FluxerLavalinkBridge({ voice });
const node = new LavalinkNode({
  url: 'http://127.0.0.1:2333', password: process.env.LAVALINK_PASSWORD!,
  userID: client.user!.id,
});
node.on('nodeError', error => console.error(error));
await node.connect();
const music = new MusicManager({ nodes: [node], audio, onError: console.error });
const player = music.createPlayer(guildID);
await player.connect(channelID);
player.enqueueResult(await music.search('scsearch:termo'));
await player.play();
```

If you derive `userID` from `client.user.id`, wait until the client is ready.
A configured bot ID lets you set up the integration before `bot.login()`.
Validate IDs and permissions in the command. The [lavalink.ts](../../examples/lavalink.ts)
example shows commands for join, play, pause/resume, skip, stop, seek, volume,
queue, shuffle, and leave.

`FluxerLavalinkBridge({ voice, maxStreams = 128, reconnect? })` maintains one
audio output per guild. Audio reconnection makes up to five attempts, with an
initial delay of 250 ms and a cap of 5000 ms; `false` disables it. An HTTP or
voice connection failure triggers `playerError`/`onError`, sets
`state.connected = false`, and stops position estimation. The bridge reconnects
the output without resending the track. A new Lavalink session rebuilds the
player; a resumed session preserves playback. After fixing a failure, call
`player.connect(channelID)` to retry the output. To switch channels, destroy
the player and create another one.

`maxStreams` limits the entire bridge across all its nodes. Set it alongside the
output limits for each `LavalinkNode` and the server/plugin.

`size` reports the number of bridge outputs, and `close()` closes them. The
bridge leaves only channels it opened and refuses to take over a native voice
connection owned by someone else. `MusicManager.close()` disconnects its
players, but the bridge can be reused in another manager. You still own the
`voice` instance. Pass it to `Yuzuha({ client, music, voice })` as well if you
want the bot to close it. The Lavalink nodes also remain your responsibility.

The plugin streams stereo Opus at 48 kHz in 20 ms frames, with no FFmpeg or
transcoding in the plugin-to-bridge path. SDK 3.1.0 decodes and publishes mono
audio to LiveKit. When paused or idle, the stream sends silence to keep the
publication active. `stop()` stops the track, and `destroy()`/leave releases the
voice connection and HTTP output. Headers authenticate the output; your proxy
must allow unbuffered streaming.

## Lavalink v4 client

```ts
import { LavalinkNode } from 'yuzuha/music';

const node = new LavalinkNode({
  url: 'http://127.0.0.1:2333',
  password: process.env.LAVALINK_PASSWORD!,
  userID: bot.client.user!.id,
});
node.on('nodeError', error => console.error(error));
await node.connect();
const result = await node.loadTracks('scsearch:termo de busca');
```

Use the configured bot ID or obtain `userID` after the client is ready. The
password is sent in headers; HTTP redirects are rejected. The URL can include a
proxy prefix such as `/audio/`. REST uses `/v4`; the WebSocket connection uses
`/v4/websocket`. The node's `sessionID` comes from Lavalink's `ready` and is
distinct from the voice `sessionId`.

| Method | Result |
|---|---|
| `connect()` | Waits for readiness and resumption setup; concurrent calls share the connection |
| `loadTracks(identifier, signal?)` | Union of `track`, `playlist`, `search`, `empty`, or `error`; `empty.data` is `null` |
| `decodeTrack(encoded, signal?)`, `decodeTracks(encoded[], signal?)` | Validated metadata; batch of 1–1000 tracks, also subject to a byte limit |
| `getInfo(signal?)`, `getStats(signal?)` | Node information and statistics |
| `getPlayers(signal?)`, `getPlayer(guildID, signal?)` | Remote snapshot of the current session |
| `updatePlayer(guildID, patch, { noReplace?, signal? })` | PATCH for track, voice, volume, pause, position, and filters |
| `destroyPlayer(guildID, signal?)` | Remote DELETE with no automatic retry |
| `openAudioStream(guildID, signal?)` | Incremental WebM/Opus output from the plugin; `data` has one consumer, and `close()` cancels the connection |
| `subscribe(listener)` | Subscribes to events and returns an unsubscribe function |
| `subscribeLifecycle(listener)` | Ready, disconnect, and closed events without tying services to the WebSocket |
| `diagnostics` | Counters for requests, shared searches, cache, pending operations, and `activeAudioStreams` |
| `close()` | Cancels network operations and reconnection, waits for requests, and removes listeners; idempotent |

`loadTracks` and information queries work without a player session. Player
operations require `connect()` to have completed. Search sources and prefixes
depend on the plugins and source managers installed on the Lavalink server.

| Option | Default |
|---|---|
| `timeoutMs` | 10000 ms for connection and requests, including reading the body |
| `resumeTimeoutSeconds` | 60; zero disables session resumption |
| `reconnect` | Up to 5 attempts, initial delay of 1000 ms, cap of 30000 ms; `false` disables it |
| `maxPendingRequests` | 128 requests; excess requests receive `LAVALINK_CAPACITY` |
| `maxPendingLoads` | 1024 search calls awaiting a response, even when they share a request |
| `maxResponseBytes` | 2000000 bytes per response or event |
| `maxAudioStreams` | 128 concurrent audio outputs, limited separately from short REST requests |
| `audioIdleTimeoutMs` | 15000 ms without data during an audio read; opening the stream uses `timeoutMs` |
| `cache` | LRU cache of up to 64 searches, 4000000 serialized bytes, and a 15000 ms TTL; `false` disables it |
| `sessionID` | Optional previous session to try to resume |
| `fetch`, `socketFactory` | Injectable implementations for tests and custom infrastructure |

The cache returns isolated copies and does not store `error` results. Identical
searches share an in-flight request, even with different signals. Each call
can cancel its own wait; when the last caller cancels, the request is aborted.
The cache byte limit applies to JSON; heap usage is higher.

After reconnecting, check `ready` and its `resumed` boolean. `false` means the
server lost the players from the previous session. `MusicManager` rebuilds them
as described below. If you use only `LavalinkNode`, you are responsible for
rebuilding them. Lavalink's buffered events are delivered only after session
confirmation. The buffer is capped at `maxResponseBytes` in total and at most
`maxPendingLoads` events. HTTP mutations are not retried automatically.

## Manager, queues, and controls

`new MusicManager({ nodes, audio?, voice?, maxPlayers?, queueLimit?, maxPendingControls?,
recoveryConcurrency?, onError? })` keeps one player per guild. New players and
searches use the node with the lowest `players locais + node.penalty` score
(local players plus the node penalty). `available:
false` excludes the node. Without `penalty`, placement considers only local
players. The defaults are 1000 players and 1000 pending tracks per queue.

`LavalinkNode.penalty` uses `playingPlayers + lavalinkLoad × 100` plus the
percentage of lost or null frames out of 3000 frames per minute. Lavalink
already reports the average per player, so there is no further division by
player count. When the plugin sends the audio output, the bridge uses a
different transport and ignores the counters for Lavalink's default voice
sender. CPU and player count still contribute to the calculation. A negative
deficit adds no penalty. Statistics older than 90 seconds are excluded. Yuzuha
uses this policy based on the fields Lavalink publishes; it does not measure
audio latency.

`manager.createPlayer(guildID, { node?, queueLimit?, maxPendingControls? })`
reuses an existing player. `get(guildID)` looks it up, `destroyPlayer(guildID)`
closes it, `search` queries an available node, `drain()` waits for recovery and
control operations already received, and `close()` closes all players.

`audio` takes the bridge shown above or an implementation of `MusicAudioOutput`.
`voice` is an alternative for servers that already implement another
Fluxer-compatible voice transport. It takes a `MusicVoiceAdapter` with:

```ts
interface MusicVoiceAdapter {
  join(guildID: string, channelID: string, signal: AbortSignal): Promise<MusicVoiceState>;
  leave(guildID: string): Promise<void>;
}
```

The result contains `token`, `endpoint`, and `sessionId`. The player sets
`channelId` to the requested channel, which Lavalink 4.2 also requires. If the
bridge supplies it, it must be the same channel. These values must represent
a session compatible with the audio server. An adapter that only renames Fluxer
event fields does not satisfy this contract. `audio` and `voice` are mutually
exclusive. Without either, `player.connect` rejects with `MUSIC_VOICE_ADAPTER`.

| Player operation | Behavior |
|---|---|
| `enqueue(trackOrTracks)` | Validates and copies the whole batch before inserting; an oversized batch is not partially inserted |
| `enqueueResult(result, searchIndex = 0)` | Enqueues a track, an entire playlist, or one search result; `empty` leaves the queue unchanged, and `error` throws `MUSIC_LOAD` |
| `play()` | Starts the first pending track if idle; concurrent calls do not consume two tracks |
| `skip()` | Switches to the next track, or stops if there is no next track |
| `pause(true/false)` | Pauses or resumes playback |
| `stop(clearQueue = true)` | Stops playback; can optionally preserve the queue |
| `seek(ms)` | Requires a seekable track and a position within its duration |
| `setVolume(0..1000)`, `setFilters(filters)` | Lavalink controls |
| `setLoop('off'/'track'/'queue')` | Repeats the track or queue when the track ends normally |
| `connect(channelID)` | Opens the Fluxer audio output or obtains voice credentials through the configured adapter |
| `clearQueue()` | Removes pending tracks without interrupting the current track |
| `remove(index, count = 1)`, `move(from, to)`, `shuffle(random?)` | Edit pending tracks using zero-based indexes; validation failures leave the queue unchanged |
| `queuePage(start = 0, count = 25)` | Copies only the requested page; the default is limited to the remaining items |
| `current`, `queue`, `state` | Copies for inspection; `queueSize` avoids copying the queue |
| `position`, `isPaused`, `volume`, `activeFilters` | Position estimated with a monotonic clock accounting for pause, connection, and timescale, plus current settings |
| `isRecovering`, `recover()` | Recovery state and explicit retry after a failure |
| `drain()`, `destroy()` | Wait for received operations; destroying cancels controls and closes the voice connection and player |

Each player serializes controls and events; different guilds remain independent.
Up to 128 controls can wait per player, configurable through `maxPendingControls`.
Excess controls receive `MUSIC_CONTROL_LIMIT`. `pendingControls` lets you
monitor that load. Track events have reserved space, and duplicate pending
events are dropped even when controls reach the limit.
A PATCH that fails or returns invalid state does not remove the next track
from the queue. The guild identity, track, settings, and REST response state
are validated before confirmation. Custom backends must also return valid state.
A network error after remote confirmation can leave the outcome uncertain:
check the remote state before deciding whether to repeat an action.

`TrackEndEvent` advances the queue for `finished` and `loadFailed`; `stopped`,
`replaced`, and `cleanup` follow the protocol rules. The reserved
`userData.__yuzuhaPlayback` field identifies the playback instance so old or
duplicate events can be discarded, even for tracks with the same encoded value.
Listen for `trackStart`, `trackEnd`, `queueEnd`, `playerError`, `voiceClose`,
`nodeDisconnect`, and `recovered` on the player. Unexpected plugin events are
not treated as track endings. The manager's `onError` receives failures during
automatic advancement and recovery.

## Recovery after disconnect

With `resumed: true`, Lavalink keeps playing and replays buffered events. The
manager preserves the player and does not send another PATCH to restart the
track. With `resumed: false`, it rebuilds the track, last known position, pause
state, volume, and filters. If an automatic transition was interrupted, recovery
picks up the next track. Responses from the old session do not confirm local
queue changes.

With `audio`, the bridge reopens output for the new session and reuses the voice
publication if it is still connected. With `voice`, the adapter receives another
`join` call to refresh credentials. Your `join` must support renewing credentials
for the same guild and channel, honor the signal, and undo incomplete joins
when it fails. The queue stays in the manager's memory and is not sent to the
node in full.

`recoveryConcurrency` limits rebuilding to four concurrent players per node.
Adjust it if the node has a lower HTTP limit. During recovery, controls receive
`MUSIC_RECOVERY_REQUIRED` until they run against the recovered player. A failure
leaves `isRecovering` set and is reported through `playerError`/`onError`. After
fixing the cause, `await player.recover()` explicitly retries the rebuild. If an
operation's outcome is uncertain, check the remote state before retrying.

A custom backend can implement `subscribeLifecycle`. Without it, call
`await manager.recoverNode(backend)` to mark and rebuild the players with the
same limits. There is no automatic migration between nodes or persistence across
process restarts. WebSocket resumption, session rebuilding, and persistence are
separate lifecycles.

## Context, shutdown, and testing

Pass `music` and/or `voice` in the bot options and access the services through
`ctx.music` and `ctx.voice`. Without them, calls receive `NATIVE_UNAVAILABLE`.
These services act with the bot's authority, so check the guild, channel, and
permissions in the command before calling the integration. The script functions
below enforce these checks; in the native API, you are responsible for them.

## Function mode

Configure `music` and/or `voice` in the bot options before using these functions.
Function mode does not start nodes, log in, or accept streams, `encoded` blobs,
tokens, or voice endpoints. A missing service produces `NATIVE_UNAVAILABLE`.
All functions require a guild and do not work in DMs.

### Voice state and connections

| Function | Return value and behavior |
|---|---|
| `$voiceState[usuário?]` | Normalized voice state for the user (the author by default), without `sessionID`; `null` if absent |
| `$voiceChannelOf[usuário?]` | The user's channel ID or an empty string |
| `$voiceMembers[canal?]` | Up to 100 voice states in the channel; defaults to the author's voice channel |
| `$voiceStates` | Up to 100 voice states in the guild, without authenticated sessions |
| `$botVoiceChannel` | The bot's connected channel or an empty string |
| `$voiceJoin[canal?]` | Joins the specified channel or the author's voice channel and returns its ID |
| `$voiceLeave[canal?]` | Leaves the current connection; if specified, the channel must match the bot's |
| `$voiceStatus` | `connected`, `channelID`, `guildID`, `playing`, `playingVideo`, `volume` |
| `$voiceStop` | Stops audio and video |
| `$voiceVolume[volume?]` | Gets or sets an integer volume from 0 to 200 |
| `$botVoiceState[selfMute?;selfDeaf?]` | Updates the bot's boolean flags to `true`/`false` |

### Voice events

With `voice: new FluxerVoice(client)` configured, `bot.scriptEvent` receives
events from native and LiveKit connections through the `NativeVoice.subscribe`
port:

| Script event | SDK event | Available fields |
|---|---|---|
| `voiceReady` | `ready` from VoiceConnection/LiveKit | `$eventName`, `$eventGuildID`, `$eventChannelID` |
| `voiceDisconnect` | `disconnect` from VoiceConnection/LiveKit | The same IDs |
| `voiceError` | `error` from VoiceConnection/LiveKit | IDs, `$eventErrorCode`, `$eventErrorMessage` |
| `voiceServerLeave` | `serverLeave` from LiveKit | IDs |
| `voiceSpeakerStart` / `voiceSpeakerStop` | `speakerStart` / `speakerStop` from LiveKit | IDs and the participant's `$eventUserID` |

The initial join emits `voiceReady` after the driver resolves: the SDK may emit
`ready` before returning the connection. Later `ready` events are also forwarded.
The context is normalized and immutable. It contains no SDK connection, tokens,
endpoints, session IDs, or audio data. Errors expose only allowlisted codes
(`ECONNRESET`, `ETIMEDOUT`, `ECONNREFUSED`, `EPIPE`; others become `VOICE_STATE`)
and the fixed message `Falha na conexão de voz.` Raw messages can contain
secrets and are never passed to scripts.

Speaker events accept only numeric identities of up to 128 digits and forward at
most **20 events per second per connection**, shared between start and stop.
Excess events are dropped, not queued. Do not use this sample as a complete
presence log. The remaining events follow normal script execution limits. The
subscription is removed when the bot shuts down or voice `close()` runs.
Without a configured voice service, these handlers are inactive, with no extra
listeners on the Client. `once` and plugin disposal work as they do for other
script events.

In speaker events, the participant is the actor. Other events have no implicit
actor; set `actorID` explicitly if an operation requires authorization.
The default context channel is the voice channel. For text notifications, set
`channelID` on the handler:

```ts
bot.scriptEvent({
  event: 'voiceError',
  channelID: '123456789012345678',
  code: 'Voz no servidor $eventGuildID: $eventErrorCode — $eventErrorMessage',
});
```

`requestVoiceStateSync` is internal; `audioFrame` and raw media subscriptions
remain outside function mode.

### Search, playback, and queue

| Function | Return value and behavior |
|---|---|
| `$musicSearch[busca;limite?]` | Metadata for up to 25 results (default 10); query length is 1 to 500 characters |
| `$musicPlay[busca;índice?]` | Selects **one** track from a search or playlist (index 1 to 100, default 1), connects if necessary, queues it, and starts playback if idle; returns track metadata |
| `$musicNowPlaying` | `{current, position, paused, volume, loop}`; `current: null` when idle |
| `$musicQueue[página?]` | `{page, total, tracks}`; pages start at 1, with up to 25 tracks per page; a page beyond the end returns an empty list |
| `$musicPause` / `$musicResume` | Pauses or resumes playback |
| `$musicSkip` | Advances and returns the next track's metadata, or `null` if there is no next track |
| `$musicStop[limparFila?]` | Stops playback; `true` by default, `false` preserves the queue; does not leave voice |
| `$musicRemove[índice;quantidade?]` | Removes and returns up to 25 tracks; the default count is 1 |
| `$musicMove[de;para]` | Moves a track within the queue |
| `$musicShuffle` / `$musicClear` | Shuffles or clears the queue without changing the current track |
| `$musicLoop[off\|track\|queue?]` | Gets or sets loop mode |
| `$musicVolume[volume?]` | Gets or sets an integer volume from 0 to 200 in function mode |
| `$musicSeek[ms]` | Integer position in milliseconds, within the track duration and only when seeking is supported |
| `$musicFilters[json?]` | Gets or replaces standard filters; `{}` clears the filters |

Track and page indexes start at **1**. Track metadata includes `identifier`,
`title`, `author`, `length`, `isStream`, `isSeekable`, `uri`, `artworkUrl`, and
`sourceName`. It does not include `encoded`, `pluginInfo`, or `userData`.
Music reads (except search) and controls require an existing player. Use
`$musicPlay` to create one. A search with no results returns `[]`; attempting to
play with no results raises an error without creating a player. Node
unavailability and backend failures propagate to the caller.

`$musicFilters` accepts up to 5000 characters of JSON with known `MusicFilters`
keys and numeric fields: `volume`, `equalizer`, `karaoke`, `timescale`, `tremolo`,
`vibrato`, `rotation`, `distortion`, `channelMix`, and `lowPass`. It does not
accept `pluginFilters` because their format depends on external plugins with no
contract the script can validate. Values must be finite numbers. Filter volume
ranges from 0 to 5. The equalizer accepts up to 15 distinct bands from 0 to 14
and gain from -0.25 to 1. Timescale accepts positive values up to 10.
Depth and channelMix range from 0 to 1, frequencies must be positive (vibrato
up to 14), karaoke does not accept negatives, and lowPass smoothing must be
greater than 1. Unknown objects, arrays, or fields are rejected; JSON is never
treated as code.

### Authorization and partial failures

Joining or playing requires **Connect for the author** and **Connect + Speak
for the bot**, checked in the destination channel. `$musicPlay` requires the
author to be in voice and uses their channel when connecting. It does not move
a player already connected to another channel. In that case, queueing from
another channel also requires **MoveMembers**.

Voice controls (`leave`, `stop`, volume, and bot voice state) and music controls
(pause, resume, skip, stop, queue editing, loop, volume, seek, and filters,
including their read operations) require the author to be in the bot or player's
channel **or have MoveMembers** in the guild. Other reads do not require that
permission. Guards and execution, output, and queue limits still raise errors
inside `$try`.

If connecting fails, the native player tries to undo the join. If connecting
succeeds but playback fails, the error propagates: the player remains connected
and the track stays queued for recovery, rather than reporting a false success.
Calling `$musicPlay` again queues another track; it is not idempotent. Check
`$musicQueue` before retrying.

```text
$musicPlay[scsearch:termo]
$musicQueue[1]
$musicPause
$musicVolume[50]
$musicResume
```

`bot.destroy()` drains commands, shuts down players and voice, and destroys the
client, propagating shutdown failures. You still own the Lavalink nodes. After
shutting down the bot, call `await node.close()`. Supplied stores retain their
existing ownership policy.

`MockMusicBackend` and `mockTrack` come from `yuzuha/testing`. The example below
and [music-offline.ts](../../examples/music-offline.ts) do not connect to a server:

```ts
import { MusicManager } from 'yuzuha/music';
import { MockMusicBackend, mockTrack } from 'yuzuha/testing';

const backend = new MockMusicBackend();
const music = new MusicManager({ nodes: [backend] });
try {
  const player = music.createPlayer('100');
  player.enqueue([mockTrack('primeira'), mockTrack('segunda')]);
  await player.play();
  await player.skip();
  console.log(player.current?.info.title); // segunda
} finally { await music.close(); }
```

Protocol references checked on 22/10/2026:
[Lavalink REST](https://lavalink.dev/api/rest),
[Lavalink WebSocket](https://lavalink.dev/api/websocket), and
[session resumption](https://lavalink.dev/api/#resuming),
[Lavalink plugins](https://lavalink.dev/api/plugins), and
[Fluxer voice](https://github.com/fluxerjs/core/tree/main/packages/voice).
`npm run music:integration` starts a local Lavalink 4.2.2 instance and tests
the plugin, Yuzuha controls, and the actual voice SDK 3.1.0 decoder with
synthetic audio. Only LiveKit publication is mocked; no bot logs in, and there
is no listening test in a real room. Dispatch timings do not measure audio latency.
