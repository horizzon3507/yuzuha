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

The [HTTP inventory](HTTP-MATRIX.md) lists 492 operations. The client supports
160 with explicit bot credentials and `get_gateway_bot`. Eleven public requests
and eleven webhook token routes omit bot authorization. The other 309 operations
include personal sessions, OAuth and administration.

Keep webhook URLs, raw dispatch data and the REST client out of scripts.
`onGatewayDispatch` subscribes when the SDK WebSocket is available and does not
replay earlier events. The `DispatchName` type includes documented names even
when a bot or instance cannot receive the event. Use
[`bot.scriptEvent`](EVENTS.md) for filtered script payloads.

## Full HTTP client and validation

Use `yuzuha/api/full` in trusted native code. It types, validates and sends all 492
operations through Fetch. Set the versioned base URL of a trusted instance.
Discovery uses `/.well-known/fluxer` at the origin root.

```ts
import { FluxerHTTP, validateRequest } from 'yuzuha/api/full';

const http = new FluxerHTTP({ baseURL: 'https://example.invalid/api/v1' });
const input = validateRequest('list_messages', {
  path: { channel_id: '123' }, query: { limit: '10' },
});

function readMessages(token: string) {
  return http.request('list_messages', { ...input, auth: { scheme: 'botToken', token } });
}
```

Supply a compatible [credential](https://docs.fluxer.com/authentication/) per request.
Use `botToken` for bots, `sessionToken` for user clients and `oauth2Token` for delegated
access with the required scopes. Undeclared schemes omit Authorization except on
`get_gateway_bot`. Access may still require signed URLs, certificates, additional
proofs or service signatures. Supply a custom `fetch` for these and for rate limits.

The client sends JSON, multipart [OAuth](https://docs.fluxer.com/http-api/oauth2/)
fields and `payload_json` with `files` for uploads. Downloads return `Uint8Array`.
Documented 302 responses return `{ location }` without following redirects. Never log
these values. `FluxerHTTPError` includes the operation, status (0 for network errors)
and `retryAfter`. There are no automatic retries. Pass `signal` to cancel.

`validateRequest` copies and checks path, query, header and body data only.
Use plain JSON up to 64 levels and 250,000 values. `validateResponse` accepts the
operation, result and optional status. Both throw `FluxerValidationError` without
including field values. Validation checks types, required fields, alternatives,
patterns and declared limits. Instance rules and permissions are enforced by Fluxer.

`FluxerHTTP` defaults to `validation: 'strict'`. Use `'request'` for input validation
alone if the instance returns different responses. Enable either mode on the bot
client with `new FluxerAPI(bot.client, { validation: 'strict' })` or `'request'`.
The default `'basic'` keeps existing checks without loading the schemas.
The SDK decodes the response, so validation accepts any success variant of the operation.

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

### Script functions backed by the API

- `$channelInvites[123]` defaults to the current channel. Both actors need
  `ManageChannels`. Creation requires `CreateInstantInvite`. Deletion checks the
  guild and requires `ManageChannels` or `ManageGuild` for an invite without a channel.
- `$guildWebhooks` requires guild-wide `ManageWebhooks` for both actors. It omits
  tokens, as do `$webhooks` and `$createWebhook`. Keep secrets in the native adapter.
- `$webhookProfile[123]` reads the delivery profile with the credential fetched by
  the bot. The profile must match the authorized guild and channel.
  `$webhookCallback[123;slack;$object[text;Hello]]` also accepts `github`, `instatus`
  and `libredesk`. Only configured bot owners can send. Both actors need
  `ManageWebhooks`, `ViewChannel` and `SendMessages`. Use trusted input.
  The function accepts no token, URL or alternate channel. Optional GitHub event
  and delivery parameters correspond to `x-github-event` and `x-github-delivery`
  in the HTTP client's `header` field. The adapter accepts Slack's plain text
  `ok` response. See the [webhook contract](https://docs.fluxer.com/http-api/webhooks/).
- `$entranceSound[123]` requires both actors in that channel with `ViewChannel`,
  `Speak` and `UseSoundboard`. It also requires the entrance sound perk and a sound.
- `$publicApplication[123]` returns selected public fields.
  `$usernameTagAvailable[name;0012]` is restricted to configured bot owners.
- `$operatorPassRelease`, `$operatorPassState[BR]`, `$operatorPassWall[25;0]`
  and `$premiumPrices[BR]` read public data. Wall pagination is local.
  Prices use minor currency units such as cents.
- `$reportFlow[message;in_app;en-US]` reads screens and options without filing a report.
- `$sharedPrivateChannelIDs` lists only the IDs of conversations shared with the
  author. Run it in a one-to-one DM. `$pinPrivateChannel[true]` pins the current
  conversation and `false` unpins it. Both functions require a configured bot owner
  participating in the [private channel](https://docs.fluxer.com/http-api/users/private-channels/).
- **`$deleteMyChannelMessages` requests deletion of all bot messages in the current
  channel and its threads.** It requires a bot owner and both actors need
  `ManageMessages` and `SendMessages`. It never sends a password or verification
  code. Use `$bulkDeleteMyMessages[100]` to limit cleanup to the last 100 messages.
- `$botNickname[Help]` requires `ManageNicknames` for the author and `ChangeNickname`
  for the bot. `$botRole[123;true]` adds a role and `false` removes it. Both actors
  need `ManageRoles`. The author must outrank the bot or own the guild. The role
  must be below both actors and cannot be managed.
- **`$replaceSelfAssignableRoles[sections]` replaces every section. An empty list removes them all.**
  Only the guild owner can call it. The bot needs `ManageGuild` and `ManageRoles`.
  Pass up to ten objects with `roles` (1 to 25 objects with `id` and an optional
  `description`), optional `id`, `content`, `maxRoles` and `requiredRoleIDs`.
  Validation checks the batch before sending it. Only roles with zero guild
  permissions qualify. Review channel overrides as well.

The inventory links 173 of the 183 bot client operations to related functions. The remaining
10 only have native access in this inventory. A function may use cached data or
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
