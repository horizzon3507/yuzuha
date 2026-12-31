# Fluxer API

Use `ctx.resources` in commands. Protected operations verify the guild and the
permissions of both the author and the bot. Trusted JS/TS integrations can
call a typed HTTP operation directly through the SDK's REST client.

```ts
import { Yuzuha } from 'yuzuha';
import { FluxerAPI, onGatewayDispatch } from 'yuzuha/api';

const bot = new Yuzuha();
const api = new FluxerAPI(bot.client);

async function history(channelID: string, signal: AbortSignal) {
  return api.request('list_messages', {
    path: { channel_id: channelID },
    query: { limit: '25' },
    signal,
  });
}

const stop = onGatewayDispatch(bot.client, 'MESSAGE_POLL_VOTE_ADD', (data, shardID) => {
  // Validate data before accessing fields. Raw payloads may include private data.
});
stop();
```

The example does not connect. Authenticated requests require a connected client.
The SDK handles instance routing, rate limits and errors. Pass snowflakes as
strings to preserve precision. Use `reason` for an audit log reason and `files`
for multipart requests. Types follow the [OpenAPI](https://fluxer.com/api/v1/openapi.json).
The adapter verifies routes, segments and required parameters at runtime.
The server validates content, instance limits and effective permissions.

The [HTTP inventory](../HTTP-MATRIX.md) lists 492 operations. The client supports
160 with explicit bot credentials and `get_gateway_bot`. Eleven public requests
and eleven webhook token routes omit bot authorization. The other 309 operations
include personal sessions, OAuth and administration.

Keep webhook URLs, raw dispatch data and the REST client out of scripts.
`onGatewayDispatch` subscribes when the SDK WebSocket is available and does not
replay earlier events. The `DispatchName` type includes documented names even
when a bot or instance cannot receive the event. Use
[`bot.scriptEvent`](EVENTS.md) for filtered script payloads.

## Authorized resources

- `ctx.resources.stages` manages [stages](https://docs.fluxer.com/http-api/stage-instances/).
  Join with `$voiceJoin[123;audience]` and raise your hand with `$stageRequest[123;true]`.
  `$stages` lists visible cached stages.
- `ctx.resources.polls` creates, reads and closes [polls](https://docs.fluxer.com/http-api/polls/).
  `$createPoll[Today?;$array[Yes;No];24]` returns the message ID.
  `$pollInfo[123]` returns an empty string for messages without a poll.
  `$pollVoters[123;1;25]` requires public voters and always-visible results.
  Voting requires a personal session.
- `ctx.resources.soundboard` manages [sounds](https://docs.fluxer.com/http-api/soundboard/).
  `$soundboard[true]` lists default sounds. `$soundSend[123;456]` plays a sound
  in the connected channel. External sounds also require `UseExternalSounds`.

All three resources are optional for custom adapters.

- `ctx.resources.channels.changeForumTag` creates, edits and deletes forum and media
  tags. `$createForumTag[123;Art;true]`, `$editForumTag[123;456;Music]` and
  `$deleteForumTag[123;456]` require `ManageChannels` and return the updated tags.
- `$roleMemberCounts` requires `ManageRoles` for both actors and excludes `@everyone`.
  Fluxer counts can be up to 30 seconds old.
- `$soundSource[123;456]` reads the public profile of a discoverable source guild.

The inventory links 150 native operations to related functions. The remaining
33 only have native access in this inventory. A function may use cached data or
support a subset of the arguments. For instance, `$voiceState` uses the Gateway.
See the [function reference](functions/FUNCTIONS.md).

## Verify the contracts

Save the OpenAPI document locally. Check its SHA-256 against the HTTP inventory.
Generation and verification use this local file without network access.

```sh
npm run api:generate -- artifacts/parity/openapi.json --check
node scripts/sdk-contracts.mjs
node scripts/parity-matrix.mjs --check --release
```

To regenerate the HTTP client, omit `--check` from the first command. Review
credential, type and route changes before accepting an updated inventory.
