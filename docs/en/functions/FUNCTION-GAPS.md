# Safe coverage and exclusions

The v0.9.0 contract for the SDK version pinned in the lockfile is **100,00%
safe coverage (957/957), with zero pending entries** in the current inventory.
Canonical functions and their aliases are listed in the
[generated reference](FUNCTIONS.md).

The [semantic matrix](../PARITY-MATRIX.md) is the source of truth. It is
generated from the per-area JSONL files in `scripts/parity/`. It covers
core/builders/types and the companion packages
voice/sharding/sharding-redis/rest/ws/collection/util. For the latest counts
and coverage percentages, consult the matrix.

## Covered areas

| Area / JSONL file | Safe scope covered | Existing foundation |
|---|---|---|
| pure | CDN, inviteUrl, constants/flags/bitfields, parsing/guards, errors, instance helpers, and declarative collection operations | ctx.cdn, SDK helpers, and array/text functions; no arbitrary JS access |
| resources | No pending entries; administrative operations use owner guards and normalized return values | ctx.resources.instance/cache/self/gateway/webhooks/collectors and shard/cluster snapshots |
| entities | Normalized fields and guild/channel/thread/member/message operations: discovery, ownership transfer, role hoist, group DMs, acks/read-state, per-user thread settings, and batch sticker operations | users/channels/threads/messages/roles/expressions ports; shared authorization and mocks |
| events | Safe ClientEvents events with actor information, partial context, and sensitive data redaction | Native contextual events already cover the SDK; script-events.ts adapts safe SDK events and six voice events |
| voice | Voice states, participants, and declarative audio/music controls | VoiceStateTracker, voice/music ports, FluxerVoice, the Lavalink plugin, and queues |

All five areas have no pending entries in this release. For new SDK APIs, add
an explicit classification before implementing them; do not create a second
registry. Voice events from the voice package belong to the voice area.
ClientEvents events, including voice state events, belong to the events area.

## Matching names do not establish equivalence

Embeds use typed parts (`$embed`, `$title`, `$fields`, etc.), not mutable
builders. Payloads use validated objects and are sent only after
authorization. Use `$prop` to read data exposed by resources. The corresponding
row in the matrix identifies the resource, how it is composed, and any
normalization differences.

A method in `ctx.resources`, a similar built-in name, or a re-export in
`yuzuha/sdk` does **not** establish access through function mode. For example,
native collectors expose streams and full results; `$awaitMessage` returns
only the content, and `$awaitReaction` only the user. `$collectMessages` and
`$collectReactions` return normalized results from a bounded window in the
current channel, without arbitrary listeners.

## Documented exclusions

Do not implement wrappers for login/destroy/emit, raw ws/REST/Routes,
broadcastEval/eval, constructors/iterators, _patch/internal fields,
credentials, or sudo secrets. The categories are internal, credentials,
lifecycle, eval, raw-transport, and data-only. Erased types and class identity
do not represent script operations. Useful public properties that have not
been normalized remain pending rather than being dismissed as data-only.

There is no JavaScript `$eval`, and user text is never reinterpreted as code.
JS/TS plugins are trusted code and do not change this boundary.

## How to resolve a pending entry

Follow the [procedure in PARITY.md](../PARITY.md#adicionar-uma-função-e-atualizar-o-contrato):
implement the operation on top of authorized ports, test the normal, empty,
and error cases, change the existing JSONL entry to function/equivalent, and
regenerate the docs. Keep one entry per line without reordering areas from
other PRs. `npm run check` allows pending entries but rejects missing, stale,
or duplicate classifications and nonexistent functions. A release requires
`node scripts/parity-matrix.mjs --check --release` to report zero pending entries.

## Limits of the language itself

Persistence still needs a design for property-based indexes; SQLite already
uses targeted writes for variables and cases. Streaming uploads without
buffering bytes depends on SDK support. These require changes to their own
contracts, not exposure of the raw transport. For complex native operations,
follow the [JS/TS guide](../NATIVE.md).
