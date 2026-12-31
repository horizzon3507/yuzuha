# Automated parity matrix

This matrix is generated from installed declarations and `scripts/parity/*.jsonl`. Run `npm run docs:generate` to update it; do not edit the result by hand.

## Function-mode semantic contract

Parity means every safe SDK operation can be reached by scripts, with documented exclusions. Coverage is not inferred from names used in native code. Each ID includes package, export and member or event.

- **function**: operation reached by the listed functions.
- **equivalent**: equivalent behavior through composition of existing functions, described in the justification.
- **excluded**: outside the language for safety or because it does not represent an operation; category and reason are visible.
- **pending**: safe operation reserved for the indicated area; allowed during development, not in the release gate.

**Function-mode safe coverage: 100.00%** (1001/1001). Denominator = function + equivalent + pending; excluded is not counted. Each row is one unit, including re-exports in different packages; this is not a measurement of tests or parameter completeness.

Inventory: all exports (including types), non-private own class members, constructors and events of exported *Events contracts. Inherited members appear in the originating export. Runtime enums/constants require operational classification; interfaces and aliases are data-only. New APIs require explicit review.

Packages: @fluxerjs/core, @fluxerjs/builders, @fluxerjs/types, @fluxerjs/voice, @fluxerjs/sharding, @fluxerjs/sharding-redis, @fluxerjs/rest, @fluxerjs/ws, @fluxerjs/collection, @fluxerjs/util.

| Status | Items |
|---|---:|
| function | 461 |
| equivalent | 540 |
| excluded | 944 |
| pending | 0 |

## Pending items by area

| Area | Pending items |
|---|---:|
| pure | 0 |
| resources | 0 |
| entities | 0 |
| events | 0 |
| voice | 0 |

## pure

| ID | Type | Status | Functions / exclusion | Justification |
|---|---|---|---|---|
| `@fluxerjs/builders#APIAttachmentPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#AttachmentBuilderOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#AttachmentFileInput` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#AttachmentPayloadOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#EmbedAuthorOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#EmbedFieldData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#EmbedFooterOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#EmbedMediaOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#MessagePayload.static:ContentMaxLength` | property | function | $sdkConstant | ContentMaxLength is the default SDK limit; it does not modify the payload. |
| `@fluxerjs/builders#MessagePayloadCreateOptions` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#MessagePayloadData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/builders#RESTPostAPIEmbed` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/collection#Collection` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/collection#Collection.cache` | accessor | equivalent | $sdkCollection | Use the collection's local value or a clone; there is no SDK cache alias. |
| `@fluxerjs/collection#Collection.clone` | method | function | $sdkCollection | clone copies the ordered pairs without shared state. |
| `@fluxerjs/collection#Collection.concat` | method | function | $sdkCollection | concat operation on up to 1000 local pairs. |
| `@fluxerjs/collection#Collection.each` | method | equivalent | $forEach, $let, $get | Iterate over the pairs with $loopValue/$loopIndex; reuse the original value for chaining. |
| `@fluxerjs/collection#Collection.every` | method | equivalent | $arrayEvery, $loopValue | Evaluate a predicate for each pair, with $loopValue containing [key, value]. |
| `@fluxerjs/collection#Collection.filter` | method | equivalent | $arrayFilter, $loopValue | Filter the [key, value] pairs, preserving keys and order. |
| `@fluxerjs/collection#Collection.find` | method | equivalent | $arrayFind, $jsonGet, $loopValue | Find the first pair that matches the predicate and extract the value at path 1, using a fallback if absent. |
| `@fluxerjs/collection#Collection.findKey` | method | equivalent | $arrayFind, $jsonGet, $loopValue | Find the first pair that matches the predicate and extract the key at path 0, using a fallback if absent. |
| `@fluxerjs/collection#Collection.first` | method | function | $sdkCollection | first operation on up to 1000 local pairs. |
| `@fluxerjs/collection#Collection.last` | method | function | $sdkCollection | last operation on up to 1000 local pairs. |
| `@fluxerjs/collection#Collection.map` | method | equivalent | $arrayMap, $loopValue | Transform each pair; the callback receives [key, value] in $loopValue. |
| `@fluxerjs/collection#Collection.partition` | method | function | $sdkCollection | partition operation on up to 1000 local pairs. |
| `@fluxerjs/collection#Collection.random` | method | function | $sdkCollection | random operation on up to 1000 local pairs. |
| `@fluxerjs/collection#Collection.reduce` | method | equivalent | $arrayReduce, $loopValue | Reduce ordered pairs with an accumulator and $loopValue. |
| `@fluxerjs/collection#Collection.some` | method | equivalent | $arraySome, $loopValue | Evaluate a predicate for each pair, with $loopValue containing [key, value]. |
| `@fluxerjs/collection#Collection.sort` | method | equivalent | $arraySortWith, $sortLeft, $sortRight | Sort a copy of the pairs with a comparator that receives pairs and accesses key and value. |
| `@fluxerjs/collection#Collection.tap` | method | equivalent | $let, $get | Store the collection, execute the expression in the script, and return the original value with $get. |
| `@fluxerjs/collection#Collection.toJSON` | method | function | $sdkCollection | values returns the array of values in collection order. |
| `@fluxerjs/collection#Collection.toString` | method | function | $sdkCollection | text returns Collection(n). |
| `@fluxerjs/collection#LimitedCollection` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/collection#LimitedCollection.bounded` | accessor | function | $sdkCollection | describe returns bounded; null in maxSize means no explicit capacity. |
| `@fluxerjs/collection#LimitedCollection.clone` | method | equivalent | $sdkCollection | describe copies the pairs and tracks the explicit capacity, without callbacks or live state. |
| `@fluxerjs/collection#LimitedCollection.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/collection#LimitedCollection.get` | method | function | $sdkCollection | get operation on the collection's local pairs. |
| `@fluxerjs/collection#LimitedCollection.maxSize` | property | function | $sdkCollection | describe returns maxSize; null represents unlimited capacity. |
| `@fluxerjs/collection#LimitedCollection.onEvict` | property | equivalent | $sdkCollection, $jsonGet, $if | set returns the evicted pair for explicit handling with $if, without a JS callback. |
| `@fluxerjs/collection#LimitedCollection.set` | method | function | $sdkCollection | set returns the new collection and the evicted least-recently-used pair, if any. |
| `@fluxerjs/collection#LimitedCollection.sweep` | method | function | $sdkCollection | sweep returns the remaining pairs and the count of removed ones; accepts a script predicate. |
| `@fluxerjs/collection#LimitedCollectionOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/collection#ReadonlyCollection` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AddClientRuntimeOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AllowedMentions` | variable | equivalent | $object, $jsonMerge, $reply | Build allowedMentions with {parse:[], repliedUser:false} or allowlists in the payload; authorization checks any relaxation of mention restrictions. |
| `@fluxerjs/core#AllowedMentionsOptions` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AllowedMentionType` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIAllowedMentions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIBulkMessageFetchRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIBulkMessageFetchResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIBulkMessageFetchResponseChannel` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIGuildMemberSearchResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIInstance` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIInstanceEndpoints` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#APIWellKnownFluxer` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AttachmentUploadCompleteItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AttachmentUploadCompleteResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AttachmentUploadPlanItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AttachmentUploadPlanResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AuditLogActionType` | enum | function | $sdkConstant | Explicitly reads AuditLogActionType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#AuditLogChange` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AuditLogEntryPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#AuditLogFetchPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#BETA_CLIENT_CLUSTER_WARNING` | variable | excluded | internal | Native supervision protocol marker/notice; no product operation. |
| `@fluxerjs/core#BulkFetchMessagesChannelResult` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#BulkFetchMessagesOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#BulkFetchMessagesRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#BulkFetchMessagesResult` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#CacheSizeLimits` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#CacheStats` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#CDN_URL` | variable | function | $sdkConstant, $cdnURL | CDN_URL is the SDK constant for the hosted CDN; use cdnURL for the instance's base CDN URL. |
| `@fluxerjs/core#cdnAvatarURL` | function | function | $cdnURL | avatar type via the context's CDN; no request. |
| `@fluxerjs/core#cdnBannerURL` | function | function | $cdnURL | banner type via the context's CDN; no request. |
| `@fluxerjs/core#cdnDefaultAvatarURL` | function | function | $cdnURL | defaultAvatar type via the context's CDN; no request. |
| `@fluxerjs/core#cdnDisplayAvatarURL` | function | function | $cdnURL | displayAvatar type via the context's CDN; no request. |
| `@fluxerjs/core#cdnEmojiURL` | function | function | $cdnURL | emoji type via the context's CDN; no request. |
| `@fluxerjs/core#cdnGuildAssetURL` | function | function | $cdnURL | guildIcon/guildBanner/guildSplash type via the context's CDN; no request. |
| `@fluxerjs/core#cdnMemberAvatarURL` | function | function | $cdnURL | memberAvatar type via the context's CDN; no request. |
| `@fluxerjs/core#cdnMemberBannerURL` | function | function | $cdnURL | memberBanner type via the context's CDN; no request. |
| `@fluxerjs/core#cdnStickerURL` | function | function | $cdnURL | sticker type via the context's CDN; no request. |
| `@fluxerjs/core#CdnUrlOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelInviteCreateOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelMemberCountsUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelPinsUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelRecipientPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelSlowmodePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ChannelType` | enum | function | $sdkConstant | Explicitly reads ChannelType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ClientClusterEventListener` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientClusterEventMap` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientClusterEventName` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientClusterEvents` | variable | function | $sdkConstant | Explicitly reads ClientClusterEvents or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ClientClusterOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientEventListener` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientEventMethods` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientEventName` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientRuntime` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientRuntimeStatus` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#CollectedReaction` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ContentWarningLevel` | enum | function | $sdkConstant | Explicitly reads ContentWarningLevel or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#createLogger` | function | excluded | internal | The logger, the sink and process output are controlled by the trusted host; scripts do not create SDK loggers. |
| `@fluxerjs/core#DEFAULT_CACHE_LIMITS` | variable | function | $sdkConstant | Explicitly reads DEFAULT_CACHE_LIMITS or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#DEFAULT_INSTANCE_ENDPOINTS` | variable | function | $sdkConstant | Explicitly reads DEFAULT_INSTANCE_ENDPOINTS or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#DefaultReactionEmojiInput` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#DiscoveryApplicationOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#DiscoveryApplicationPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#DiscoveryOrigin` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#DiscoveryStatusPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ErrorCodes` | variable | function | $sdkConstant | Explicitly reads ErrorCodes or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#Events` | variable | function | $sdkConstant | Explicitly reads Events or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ExpressionCreateOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ExpressionEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#fetchActiveThreads` | function | function | $activeThreads | Lists active threads through the threads.active resource. |
| `@fluxerjs/core#FetchArchivedThreadsOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FetchedThreads` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FetchedUserWithProfile` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FetchJoinedArchivedThreadsOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FetchMessagesOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FetchPinnedMessagesOptions` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FetchThreadMembersOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#FluxerError` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#FluxerError.code` | property | function | $sdkError, $jsonGet | info includes code when safe; does not expose the SDK object. |
| `@fluxerjs/core#FluxerError.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#FluxerError.static:isFluxerError` | method | function | $sdkError | isFluxer tests the actual instance that failed, without exposing the error object. |
| `@fluxerjs/core#FluxerError.toJSON` | method | equivalent | $sdkError | info returns serializable metadata of SDK errors; does not expose the message, cause, URL or body. |
| `@fluxerjs/core#FluxerError.toString` | method | equivalent | $sdkError | text returns the type and known code, without exposing the message or cause. |
| `@fluxerjs/core#FluxerErrorOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ForumAvailableTag` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ForumLayout` | enum | function | $sdkConstant | Explicitly reads ForumLayout or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ForumParentEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ForumParentFields` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ForumSortOrder` | enum | function | $sdkConstant | Explicitly reads ForumSortOrder or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ForumTagOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ForumTagSetting` | enum | function | $sdkConstant | Explicitly reads ForumTagSetting or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ForumUnreadEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ForumUnreadsPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GatewayOpcodes` | enum | function | $sdkConstant | Explicitly reads GatewayOpcodes or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#GroupDmEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildChannelCreateOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildCountsUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildEmojisUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildMemberEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildMemberProfileFlags` | variable | function | $sdkConstant | Explicitly reads GuildMemberProfileFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#GuildMembersChunkPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildMemberSearchHit` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildMemberSearchOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildMemberSearchPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildNSFWLevel` | enum | function | $sdkConstant | Explicitly reads GuildNSFWLevel or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#GuildOperations` | variable | function | $sdkConstant | Explicitly reads GuildOperations or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#GuildRoleDeletePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildRoleUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#GuildStickersUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#INSTANCE_DISCOVERY_PATH` | variable | function | $sdkConstant | Explicitly reads INSTANCE_DISCOVERY_PATH or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#instanceDiscoveryUrl` | function | function | $instanceValue | discoveryURL operation on values, without a request or client configuration. |
| `@fluxerjs/core#InviteChannelSnapshot` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#InviteDeletePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#InviteGuildSnapshot` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#InviteType` | enum | function | $sdkConstant | Explicitly reads InviteType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#inviteUrl` | function | function | $inviteURL | Builds a URL using a safe code and the given base or the instance's base, without a request. |
| `@fluxerjs/core#LogFields` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#Logger` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#LoggerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#LogLevel` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageAttachment` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageAttachmentEdit` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageAttachmentFlags` | variable | function | $sdkConstant | Explicitly reads MessageAttachmentFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#MessageCall` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageCollectorEndReason` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageCollectorOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageDeleteBulkPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageEmbed` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageEmbedAuthor` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageEmbedField` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageEmbedFooter` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageEmbedMedia` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageFlags` | variable | function | $sdkConstant | Explicitly reads MessageFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#MessageFlagsBitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessageFlagsBitField.static:Flags` | property | function | $flags | table of the message family returns the names and decimal masks. |
| `@fluxerjs/core#MessageFlagsBits` | variable | function | $sdkConstant | Explicitly reads MessageFlagsBits or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#MessageFlagsResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageFlagsString` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessagePayload.static:ContentMaxLength` | property | function | $sdkConstant | ContentMaxLength is the default SDK limit; it does not modify the payload. |
| `@fluxerjs/core#MessagePrepareInput` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReactionAddManyEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReactionAddManyPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReactionPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReactionRemoveAllPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReactionRemoveEmojiPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReference` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageReferenceType` | enum | function | $sdkConstant | Explicitly reads MessageReferenceType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#MessageReplyTarget` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageSearchIndexing` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageSearchOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageSearchResponse` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageSearchResults` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageSendOptions` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageSnapshot` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#MessageType` | enum | function | $sdkConstant | Explicitly reads MessageType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#normalizeApiOrigin` | function | function | $instanceValue | normalize operation on values, without a request or client configuration. |
| `@fluxerjs/core#normalizeCacheLimit` | function | function | $sdkCacheLimit | Runs normalizeCacheLimit locally without changing the cache or emitting a warning; null represents infinity. |
| `@fluxerjs/core#OverwriteType` | enum | function | $sdkConstant | Explicitly reads OverwriteType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#parseInstanceDiscovery` | function | function | $instanceValue | parse operation on values, without a request or client configuration. |
| `@fluxerjs/core#parsePrefixCommand` | function | function | $sdkParse | prefix operation on values, without interpreting the input as code. |
| `@fluxerjs/core#parseUserMention` | function | function | $sdkParse | userMention operation on values, without interpreting the input as code. |
| `@fluxerjs/core#PartialUserGuildPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PermissionFlags` | variable | function | $sdkConstant | Explicitly reads PermissionFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#PermissionOverwriteEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PermissionResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PermissionsBitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#PermissionsBitField.any` | method | function | $flags | any operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/core#PermissionsBitField.has` | method | function | $flags | has operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/core#PermissionsBitField.missing` | method | function | $flags | missing operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/core#PermissionsBitField.static:Flags` | property | function | $flags | table of the permissions family returns the names and decimal masks. |
| `@fluxerjs/core#PermissionString` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PinnedMessagesPage` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PresenceActivity` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PresenceUpdateBulkPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PresenceUpdateOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PresenceUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ProfilePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#PublicUserFlags` | variable | function | $sdkConstant | Explicitly reads PublicUserFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ReactionCollectorEndReason` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ReactionCollectorOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ReactionEmojiPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#RelationshipType` | enum | function | $sdkConstant | Explicitly reads RelationshipType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ReplyOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#resolveCacheLimits` | function | function | $sdkCacheLimit | Runs resolveCacheLimits locally without changing the cache or emitting a warning; null represents infinity. |
| `@fluxerjs/core#ResolvedCacheLimits` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ResolvedInstance` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#resolveInstanceEndpoints` | function | function | $instanceValue | resolve operation on values, without a request or client configuration. |
| `@fluxerjs/core#resolveKlipyToImageUrl` | function | excluded | raw-transport | The SDK performs a direct fetch with automatic redirects and reads the body without a limit, outside Yuzuha's HTTP policy. |
| `@fluxerjs/core#resolvePermissionsToBitfield` | function | function | $flags | resolve in the permissions family returns exact decimal text. |
| `@fluxerjs/core#RestartClientRuntimeOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#RoleCreateOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#RoleEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#RoleResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#Routes` | variable | excluded | raw-transport | Arbitrary authenticated REST routes would bypass ports and guards; use typed operations. |
| `@fluxerjs/core#RtcRegionPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#serializeError` | function | equivalent | $sdkError | info returns serializable metadata of SDK errors; does not expose the message, cause, URL or body. |
| `@fluxerjs/core#SplashCardAlignment` | enum | function | $sdkConstant | Explicitly reads SplashCardAlignment or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#StartForumThreadOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#StartThreadFromMessageOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#StartThreadOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#STATIC_CDN_URL` | variable | function | $sdkConstant, $cdnURL | STATIC_CDN_URL is the hosted SDK constant; use cdnURL for the instance's base. |
| `@fluxerjs/core#StickerCreateOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#StickerEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#SudoVerificationOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#SystemChannelFlags` | variable | function | $sdkConstant | Explicitly reads SystemChannelFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#TextBasedChannel` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadAutoArchiveDuration` | enum | function | $sdkConstant | Explicitly reads ThreadAutoArchiveDuration or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ThreadEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadListSyncPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadMemberFlags` | variable | function | $sdkConstant | Explicitly reads ThreadMemberFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#ThreadMemberListEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadMemberListUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadMemberSettingsOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadMembersUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadParentEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadSearchOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ThreadSearchPage` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#TypingStartPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#UploadFileForSend` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#UserFlagsBitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#UserFlagsBitField.static:Flags` | property | function | $flags | table of the user family returns the names and decimal masks. |
| `@fluxerjs/core#UserFlagsBits` | variable | function | $sdkConstant | Explicitly reads UserFlagsBits or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/core#UserFlagsResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#UserFlagsString` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#VanityURLPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#WebhookEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#WebhookMessageEditOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#WebhookSendOptions` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#WebhooksUpdatePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#FluxerAPIError` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/rest#FluxerAPIError.code` | property | function | $sdkError, $jsonGet | info includes code when safe; does not expose the SDK object. |
| `@fluxerjs/rest#FluxerAPIError.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/rest#FluxerAPIError.errors` | property | excluded | credentials | Raw error bodies and metadata may contain secrets and private response data. |
| `@fluxerjs/rest#FluxerAPIError.isRetryable` | accessor | function | $sdkError, $jsonGet | info includes isRetryable when safe; does not expose the SDK object. |
| `@fluxerjs/rest#FluxerAPIError.method` | property | function | $sdkError, $jsonGet | info includes method when safe; does not expose the SDK object. |
| `@fluxerjs/rest#FluxerAPIError.path` | property | excluded | credentials | The raw path may include secrets embedded in the route. |
| `@fluxerjs/rest#FluxerAPIError.rawBody` | property | excluded | credentials | Raw error bodies and metadata may contain secrets and private response data. |
| `@fluxerjs/rest#FluxerAPIError.statusCode` | property | function | $sdkError, $jsonGet | info includes statusCode when safe; does not expose the SDK object. |
| `@fluxerjs/rest#HTTPError` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/rest#HTTPError.body` | property | excluded | credentials | Raw error bodies and metadata may contain secrets and private response data. |
| `@fluxerjs/rest#HTTPError.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/rest#HTTPError.isRetryable` | accessor | function | $sdkError, $jsonGet | info includes isRetryable when safe; does not expose the SDK object. |
| `@fluxerjs/rest#HTTPError.method` | property | function | $sdkError, $jsonGet | info includes method when safe; does not expose the SDK object. |
| `@fluxerjs/rest#HTTPError.path` | property | excluded | credentials | The raw path may include secrets embedded in the route. |
| `@fluxerjs/rest#HTTPError.statusCode` | property | function | $sdkError, $jsonGet | info includes statusCode when safe; does not expose the SDK object. |
| `@fluxerjs/rest#RateLimitError` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/rest#RateLimitError.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/rest#RateLimitError.global` | property | function | $sdkError, $jsonGet | info includes global when safe; does not expose the SDK object. |
| `@fluxerjs/rest#RateLimitError.retryAfter` | property | function | $sdkError, $jsonGet | info includes retryAfter when safe; does not expose the SDK object. |
| `@fluxerjs/types#AllowedMentionType` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIAllowedMentions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIApplicationMe` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIBan` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIBulkMessageFetchRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIBulkMessageFetchRequestItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIBulkMessageFetchResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIBulkMessageFetchResponseChannel` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannel` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannelFollowerStats` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannelOverwrite` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannelPartial` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannelPinItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannelPinsPage` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIChannelSlowmodeState` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIConnectedAccount` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APICrosspostSource` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDefaultReactionEmoji` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDiscoveryApplication` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDiscoveryCategory` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDiscoveryGuild` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDiscoveryGuildList` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDiscoveryGuildSearchOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIDiscoveryStatus` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmbed` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmbedAuthor` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmbedChild` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmbedField` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmbedFooter` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmbedMedia` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmoji` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmojiMetadata` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIEmojiWithUser` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIErrorBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIErrorCode` | enum | function | $sdkConstant | Explicitly reads APIErrorCode or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#APIExperimentAssignments` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIExpressionSourceGuild` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIFollowedChannel` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIForumTag` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIForumTagUpdate` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIForumThreadMessageRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGatewayBotResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGroupDmInvite` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGroupDmInviteMetadata` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuild` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildAuditLog` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildAuditLogEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildEmojiBulkCreateResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildFeatureToggle` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildInvite` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildInviteMetadata` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildMember` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildMemberSearchRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildMemberSearchResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildMemberSearchResult` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildPartial` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIGuildStickerBulkCreateResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstance` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceAgePolicy` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceAgePolicyGeo` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceAppPublic` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceBadges` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceBuiltInGuildBadgeImages` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceCaptcha` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceCommunity` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceConnectionProvider` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceDomainMigration` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceEndpoints` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceFeatures` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceGif` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceGuildBadge` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceLimitRule` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceLimits` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceNotice` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstancePush` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceRegistration` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceServices` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInstanceSso` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInvite` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInviteMetadata` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIInviteResponse` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessage` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageAttachment` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageCall` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageReaction` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageReference` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageSearchIndexing` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageSearchRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageSearchResponse` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageSearchResults` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageSnapshot` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIMessageSticker` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIOAuthApplication` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIPreloadMessagesResponse` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIProfileResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIReactionEmoji` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIRefreshAttachmentUrlsResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIRole` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIRtcRegion` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APISearchIndexNotReady` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIStartForumThreadRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIStartThreadFromMessageRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIStartThreadRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APISticker` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIStickerMetadata` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIStickerWithUser` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APISudoVerification` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadMember` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadMemberMuteConfig` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadMemberSettingsRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadMetadata` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadPostDataResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadSearchResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIThreadsListing` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIUser` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIUserConnection` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIUserConnectionsUpdate` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIUserPartial` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIUserProfile` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIUserTagCheck` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIVanityURL` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIVoiceState` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIVoiceStateStub` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIWebAuthnCredential` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIWebhook` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIWebhookEditMessageRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIWebhookTokenUpdateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIWebhookUpdateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#APIWellKnownFluxer` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#AuditLogActionType` | enum | function | $sdkConstant | Explicitly reads AuditLogActionType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ChannelCreateRequest` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#ChannelInviteCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#ChannelType` | enum | function | $sdkConstant | Explicitly reads ChannelType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ContentWarningLevel` | enum | function | $sdkConstant | Explicitly reads ContentWarningLevel or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#DefaultMessageNotifications` | enum | function | $sdkConstant | Explicitly reads DefaultMessageNotifications or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#EmbedMediaFlags` | variable | function | $sdkConstant | Explicitly reads EmbedMediaFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#EmbedType` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#FLUXER_EPOCH` | variable | function | $sdkConstant | Explicitly reads FLUXER_EPOCH or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ForumLayout` | enum | function | $sdkConstant | Explicitly reads ForumLayout or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ForumSortOrder` | enum | function | $sdkConstant | Explicitly reads ForumSortOrder or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ForumTagSetting` | enum | function | $sdkConstant | Explicitly reads ForumTagSetting or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GatewayAuthSessionChangeDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayCallCreateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayCallDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayCallUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelDeleteDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelMemberCountEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelMemberCountsUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelPinsAckDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelPinsUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelRecipientAddDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelRecipientRemoveDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelUpdateBulkDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayChannelUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayCustomStatus` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayDispatchEventName` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayDispatchEvents` | variable | function | $sdkConstant | Explicitly reads GatewayDispatchEvents or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GatewayEntranceSoundPlayDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayErrorCode` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayErrorCodes` | variable | function | $sdkConstant | Explicitly reads GatewayErrorCodes or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GatewayFavoriteMemeCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayFavoriteMemeDeleteDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayFavoriteMemePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayFavoriteMemeUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayForumUnreadEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayForumUnreadsDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildAuditLogEntryCreateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildBanAddDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildBanRemoveDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildCountEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildCountsUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildEmojisUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildHealthUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildMemberAddDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildMemberListItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildMemberListUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildMemberRemoveDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildMembersChunkDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildMemberUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildRoleCreateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildRoleDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildRoleUpdateBulkDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildRoleUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildSnapshot` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildStickersUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildSyncDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayGuildUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayHelloData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayIdentifyData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayIdentifyFlags` | variable | function | $sdkConstant | Explicitly reads GatewayIdentifyFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GatewayInviteCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayInviteDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayLazyRequestData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayLazyRequestSubscription` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageAckDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageDeleteBulkDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageReactionAddDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageReactionAddManyDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageReactionAddManyEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageReactionRemoveAllDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageReactionRemoveDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageReactionRemoveEmojiDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayMessageUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayOpcodes` | enum | function | $sdkConstant | Explicitly reads GatewayOpcodes or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GatewayOperatorPassUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayPassiveUpdatesDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayPresenceUpdateBulkDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayPresenceUpdateData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayPresenceUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayReactionEmoji` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayReactionMemberSnapshot` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayReadyDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayReceivePayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRecentMentionDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRelationshipAddDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRelationshipRemoveDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRelationshipUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRequestChannelMemberCountsData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRequestForumUnreadsData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRequestForumUnreadsThread` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRequestGuildCountsData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayRequestGuildMembersData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayResumeData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayResumedDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewaySavedMessageCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewaySavedMessageDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewaySendPayload` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewaySession` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewaySessionsReplaceDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadCreateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadDeleteDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadListSyncDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadMemberListEntry` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadMemberListUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadMembersUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadMemberUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayThreadUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayTypingStartDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUnavailableGuild` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUserConnectionsUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUserGuildSettingsUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUserNoteUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUserPinnedDmsUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUserSettingsUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayUserUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayVoiceServerUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayVoiceSignalDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayVoiceStateAckDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayVoiceStatesSyncData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayVoiceStateUpdateData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayVoiceStateUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayWebAuthnCredentialsUpdateDispatchData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GatewayWebhooksUpdateDispatchData` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildAnnouncementChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildCategoryChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildExplicitContentFilter` | enum | function | $sdkConstant | Explicitly reads GuildExplicitContentFilter or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GuildFeature` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildForumChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildLinkChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildMediaChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildMemberProfileFlags` | variable | function | $sdkConstant | Explicitly reads GuildMemberProfileFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GuildMemberProfileFlagsValue` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildMFALevel` | enum | function | $sdkConstant | Explicitly reads GuildMFALevel or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GuildNSFWLevel` | enum | function | $sdkConstant | Explicitly reads GuildNSFWLevel or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GuildOperations` | variable | function | $sdkConstant | Explicitly reads GuildOperations or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GuildOperationsValue` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildTextChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#GuildVerificationLevel` | enum | function | $sdkConstant | Explicitly reads GuildVerificationLevel or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#GuildVoiceChannelCreateRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#InviteType` | enum | function | $sdkConstant | Explicitly reads InviteType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#isGroupDmInvite` | function | function | $sdkParse | groupDmInvite operation on values, without interpreting the input as code. |
| `@fluxerjs/types#isGuildInvite` | function | function | $sdkParse | guildInvite operation on values, without interpreting the input as code. |
| `@fluxerjs/types#isUploadedAttachment` | function | function | $sdkParse | uploadedAttachment operation on values, without interpreting the input as code. |
| `@fluxerjs/types#MessageAttachmentFlags` | variable | function | $sdkConstant | Explicitly reads MessageAttachmentFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#MessageFlags` | variable | function | $sdkConstant | Explicitly reads MessageFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#MessageFlagsValue` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#MessageReferenceType` | enum | function | $sdkConstant | Explicitly reads MessageReferenceType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#MessageSearchScope` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#MessageType` | enum | function | $sdkConstant | Explicitly reads MessageType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#OverwriteType` | enum | function | $sdkConstant | Explicitly reads OverwriteType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#PublicUserFlags` | variable | function | $sdkConstant | Explicitly reads PublicUserFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#PublicUserFlagsValue` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RateLimitErrorBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RelationshipType` | enum | function | $sdkConstant | Explicitly reads RelationshipType or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#RESTCreateRoleBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPatchAPIGuildDiscoveryJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPatchAPIGuildEmojiJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPatchAPIGuildStickerJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentCompleteItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentCompleteRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentCompleteResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentCompleteResult` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadItem` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadMultipart` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadMultipartPart` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadRequest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadResponse` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadResponseItem` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIChannelAttachmentUploadSinglepart` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIEmbed` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIEmbedAuthor` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIEmbedFooter` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIEmbedMedia` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIGuildDiscoveryJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIGuildEmojiJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIGuildStickerJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIMessageAttachment` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIMessageAttachmentMeta` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIMessageUploadedAttachment` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTPostAPIPreloadMessagesJSONBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTRefreshAttachmentUrlsBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#RESTUpdateRoleBody` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#Routes` | variable | excluded | raw-transport | Arbitrary authenticated REST routes would bypass ports and guards; use typed operations. |
| `@fluxerjs/types#Snowflake` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#SplashCardAlignment` | enum | function | $sdkConstant | Explicitly reads SplashCardAlignment or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#SystemChannelFlags` | variable | function | $sdkConstant | Explicitly reads SystemChannelFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#SystemChannelFlagsValue` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#ThreadAutoArchiveDuration` | enum | function | $sdkConstant | Explicitly reads ThreadAutoArchiveDuration or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ThreadChannelType` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#ThreadMemberFlags` | variable | function | $sdkConstant | Explicitly reads ThreadMemberFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/types#ThreadSearchSortBy` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#ThreadSearchSortOrder` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/types#WebhookType` | enum | function | $sdkConstant | Explicit read of WebhookType or of an own key; BigInt is decimal text. |
| `@fluxerjs/util#ALL_PERMISSIONS_BIGINT` | variable | function | $sdkConstant | Explicitly reads ALL_PERMISSIONS_BIGINT or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/util#asRecord` | function | function | $sdkParse | record operation on values, without interpreting the input as code. |
| `@fluxerjs/util#BitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/util#BitField.[Symbol.iterator]` | method | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/util#BitField.[Symbol.toStringTag]` | accessor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/util#BitField.add` | method | function | $flags | add operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.any` | method | function | $flags | any operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.bitfield` | property | equivalent | $flags | resolve produces an immutable decimal mask by value, without an SDK object. |
| `@fluxerjs/util#BitField.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/util#BitField.equals` | method | function | $flags | equals operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.freeze` | method | equivalent | $flags | resolve produces an immutable decimal mask by value, without an SDK object. |
| `@fluxerjs/util#BitField.has` | method | function | $flags | has operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.missing` | method | function | $flags | missing operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.remove` | method | function | $flags | remove operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.serialize` | method | function | $flags | serialize operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.static:DefaultBit` | property | function | $sdkConstant | DefaultBit as decimal text. |
| `@fluxerjs/util#BitField.static:Flags` | property | function | $flags | table of the bits family returns the names and decimal masks. |
| `@fluxerjs/util#BitField.static:resolve` | method | function | $flags | resolve operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.toArray` | method | function | $flags | names operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#BitField.toJSON` | method | equivalent | $flags | resolve produces an immutable decimal mask by value, without an SDK object. |
| `@fluxerjs/util#BitField.toString` | method | equivalent | $flags | resolve produces an immutable decimal mask by value, without an SDK object. |
| `@fluxerjs/util#BitField.valueOf` | method | equivalent | $flags | resolve produces an immutable decimal mask by value, without an SDK object. |
| `@fluxerjs/util#BitFieldResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#createLogger` | function | excluded | internal | The logger, the sink and process output are controlled by the trusted host; scripts do not create SDK loggers. |
| `@fluxerjs/util#DeconstructedSnowflake` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#ErrorCode` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#ErrorCodes` | variable | function | $sdkConstant | Explicitly reads ErrorCodes or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/util#escapeMarkdown` | function | equivalent | $escapeMarkdown | Escapes Markdown with a limited builtin. |
| `@fluxerjs/util#FLUXER_EPOCH` | variable | function | $sdkConstant | Explicitly reads FLUXER_EPOCH or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/util#FluxerError` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/util#FluxerError.code` | property | function | $sdkError, $jsonGet | info includes code when safe; does not expose the SDK object. |
| `@fluxerjs/util#FluxerError.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/util#FluxerError.static:isFluxerError` | method | function | $sdkError | isFluxer tests the actual instance that failed, without exposing the error object. |
| `@fluxerjs/util#FluxerError.toJSON` | method | equivalent | $sdkError | info returns serializable metadata of SDK errors; does not expose the message, cause, URL or body. |
| `@fluxerjs/util#FluxerError.toString` | method | equivalent | $sdkError | text returns the type and known code, without exposing the message or cause. |
| `@fluxerjs/util#FluxerErrorOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#formatColor` | function | function | $sdkFormat | color operation on script values. |
| `@fluxerjs/util#formatEmoji` | function | function | $sdkFormat | emoji operation on script values. |
| `@fluxerjs/util#formatTimestamp` | function | function | $sdkFormat | timestamp operation on script values. |
| `@fluxerjs/util#getUnicodeFromShortcode` | function | function | $sdkParse | shortcode operation on values, without interpreting the input as code. |
| `@fluxerjs/util#isRecord` | function | function | $sdkParse | isRecord operation on values, without interpreting the input as code. |
| `@fluxerjs/util#KlipyMediaResult` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#LogFields` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#Logger` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#LoggerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#LoggerSink` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#LogLevel` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#MessageFlagsBitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/util#MessageFlagsBitField.static:Flags` | property | function | $flags | table of the message family returns the names and decimal masks. |
| `@fluxerjs/util#MessageFlagsBits` | variable | function | $sdkConstant | Explicitly reads MessageFlagsBits or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/util#MessageFlagsResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#MessageFlagsString` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#num` | function | function | $sdkParse | number operation on values, without interpreting the input as code. |
| `@fluxerjs/util#ParsedEmoji` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#ParsedPrefixCommand` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#parseEmoji` | function | function | $sdkParse | emoji operation on values, without interpreting the input as code. |
| `@fluxerjs/util#parsePrefixCommand` | function | function | $sdkParse | prefix operation on values, without interpreting the input as code. |
| `@fluxerjs/util#parseRoleMention` | function | function | $sdkParse | roleMention operation on values, without interpreting the input as code. |
| `@fluxerjs/util#parseUserMention` | function | function | $sdkParse | userMention operation on values, without interpreting the input as code. |
| `@fluxerjs/util#PermissionFlags` | variable | function | $sdkConstant | Explicitly reads PermissionFlags or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/util#PermissionResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#PermissionsBitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/util#PermissionsBitField.any` | method | function | $flags | any operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#PermissionsBitField.has` | method | function | $flags | has operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#PermissionsBitField.missing` | method | function | $flags | missing operation with masks limited to 128 bits and exact arithmetic. |
| `@fluxerjs/util#PermissionsBitField.static:Flags` | property | function | $flags | table of the permissions family returns the names and decimal masks. |
| `@fluxerjs/util#PermissionString` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#resolveColor` | function | function | $sdkFormat | resolveColor operation on script values. |
| `@fluxerjs/util#resolveKlipyToImageUrl` | function | excluded | raw-transport | The SDK performs a direct fetch with automatic redirects and reads the body without a limit, outside Yuzuha's HTTP policy. |
| `@fluxerjs/util#resolvePermissionsToBitfield` | function | function | $flags | resolve in the permissions family returns exact decimal text. |
| `@fluxerjs/util#serializeError` | function | equivalent | $sdkError | info returns serializable metadata of SDK errors; does not expose the message, cause, URL or body. |
| `@fluxerjs/util#SnowflakeUtil` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/util#SnowflakeUtil.static:dateFromSnowflake` | method | function | $snowflake | date operation; dates in ISO and bigint as decimal text. |
| `@fluxerjs/util#SnowflakeUtil.static:deconstruct` | method | function | $snowflake | deconstruct operation; dates in ISO and bigint as decimal text. |
| `@fluxerjs/util#SnowflakeUtil.static:EPOCH` | property | function | $sdkConstant | FLUXER_EPOCH as exact decimal text. |
| `@fluxerjs/util#SnowflakeUtil.static:isValid` | method | function | $snowflake | valid operation; dates in ISO and bigint as decimal text. |
| `@fluxerjs/util#SnowflakeUtil.static:parse` | method | function | $snowflake | parse operation; dates in ISO and bigint as decimal text. |
| `@fluxerjs/util#SnowflakeUtil.static:snowflakeFromTimestamp` | method | function | $snowflake | fromTimestamp operation; dates in ISO and bigint as decimal text. |
| `@fluxerjs/util#SnowflakeUtil.static:timestampFromSnowflake` | method | function | $snowflake | timestamp operation; dates in ISO and bigint as decimal text. |
| `@fluxerjs/util#str` | function | function | $sdkParse | string operation on values, without interpreting the input as code. |
| `@fluxerjs/util#TimestampStyle` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#truncate` | function | function | $sdkFormat | truncate operation on script values. |
| `@fluxerjs/util#UserFlagsBitField` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/util#UserFlagsBitField.static:Flags` | property | function | $flags | table of the user family returns the names and decimal masks. |
| `@fluxerjs/util#UserFlagsBits` | variable | function | $sdkConstant | Explicitly reads UserFlagsBits or one of its own keys; BigInt values are returned as decimal text. |
| `@fluxerjs/util#UserFlagsResolvable` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/util#UserFlagsString` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |

## resources

| ID | Type | Status | Functions / exclusion | Justification |
|---|---|---|---|---|
| `@fluxerjs/core#CacheController` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#CacheController.cascadeChannel` | method | function | $cascadeCache | Clears dependent entries in the local cache by ID; requires a bot owner. |
| `@fluxerjs/core#CacheController.cascadeGuild` | method | function | $cascadeCache | Clears dependent entries in the local cache by ID; requires a bot owner. |
| `@fluxerjs/core#CacheController.cascading` | accessor | equivalent | $cacheStats | Fields returned in the cache snapshot's limits. |
| `@fluxerjs/core#CacheController.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#CacheController.limits` | property | equivalent | $cacheStats | Fields returned in the cache snapshot's limits. |
| `@fluxerjs/core#CacheController.stats` | method | function | $cacheStats | Normalized snapshot of the local cache; requires bot owner. |
| `@fluxerjs/core#CacheController.sweepChannels` | method | function | $sweepCache | Cleanup in the selected bucket, by scope/age when applicable; no script callbacks. |
| `@fluxerjs/core#CacheController.sweepGuilds` | method | function | $sweepCache | Cleanup in the selected bucket, by scope/age when applicable; no script callbacks. |
| `@fluxerjs/core#CacheController.sweepMembers` | method | function | $sweepCache | Cleanup in the selected bucket, by scope/age when applicable; no script callbacks. |
| `@fluxerjs/core#CacheController.sweepMessages` | method | function | $sweepCache | Cleanup in the selected bucket, by scope/age when applicable; no script callbacks. |
| `@fluxerjs/core#CacheController.sweepUsers` | method | function | $sweepCache | Cleanup in the selected bucket, by scope/age when applicable; no script callbacks. |
| `@fluxerjs/core#Channel.awaitMessages` | method | equivalent | $collectMessages | A finite window with declarative filters and a normalized result, without an SDK instance. |
| `@fluxerjs/core#Channel.createMessageCollector` | method | equivalent | $collectMessages | A finite window with declarative filters and a normalized result, without an SDK instance. |
| `@fluxerjs/core#Channel.fetchRtcRegions` | method | function | $channelRtcRegions | Looks up regions for a visible channel in the current server. |
| `@fluxerjs/core#Channel.fetchSlowmode` | method | function | $channelSlowmode | Looks up the slowmode setting of a visible channel in the current server. |
| `@fluxerjs/core#Channel.sendTyping` | method | function | $sendTyping | Sends a typing indicator in the current server, requiring SendMessages for both the author and the bot. |
| `@fluxerjs/core#ChannelManager.delete` | method | equivalent | $evictCachedChannel | Removes the ID from the local cache; does not delete the channel in the API. |
| `@fluxerjs/core#Client` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Client._addMessageToCache` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._clearMessageCache` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._deferredGatewayDispatches` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._finalizeReady` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._getMessageCache` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._guildStreamSettleTimeout` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._messageCacheStats` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._onGuildReceived` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._pendingGuildIds` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._readyStubGuildIds` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._removeMessageFromCache` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._sendToAllShards` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client._ws` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client.assertReady` | method | function | $requireBotReady | When the runtime is not ready, $try cannot catch the guard error. |
| `@fluxerjs/core#Client.bulkFetchMessages` | method | equivalent | $bulkFetchMessages | Combines authorized per-channel listings; the SDK batch endpoint is restricted to user accounts. |
| `@fluxerjs/core#Client.cache` | property | equivalent | $cacheStats, $sweepCache, $cascadeCache | A facade for authorized reads, clears, and cascade operations; does not expose CacheController. |
| `@fluxerjs/core#Client.channels` | property | equivalent | $channel, $channels | Normalized lookups without exposing the SDK manager. |
| `@fluxerjs/core#Client.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Client.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#Client.emit` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#Client.events` | property | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/core#Client.fetchApplication` | method | function | $applicationInfo | Returns the authenticated application without clientSecret, with an owner guard. |
| `@fluxerjs/core#Client.fetchChannelPostData` | method | function | $channelPostData | $channelPostData retrieves post data through an authorized channel using validated IDs. |
| `@fluxerjs/core#Client.fetchDiscoveryCategories` | method | function | $discoveryCategories | $discoveryCategories retrieves categories through an instance resource guarded by a bot-owner check. |
| `@fluxerjs/core#Client.fetchEmojiMetadata` | method | function | $emojiMetadata | Returns normalized metadata by emoji ID. |
| `@fluxerjs/core#Client.fetchEmojiSource` | method | function | $emojiSource | $emojiSource looks up the source of the emoji through an authorized resource. |
| `@fluxerjs/core#Client.fetchExperiments` | method | function | $experiments | $experiments retrieves assignments for the authenticated account and is restricted to bot owners. |
| `@fluxerjs/core#Client.fetchGatewayInfo` | method | function | $gatewayInfo | Retrieves normalized gateway information with a bot-owner check. |
| `@fluxerjs/core#Client.fetchInstance` | method | function | $instanceInfo | Queries discovery for the configured instance with a bot-owner check. |
| `@fluxerjs/core#Client.fetchInstanceBadges` | method | function | $instanceBadges | $instanceBadges retrieves the instance's badges with a bot-owner check. |
| `@fluxerjs/core#Client.fetchOAuthApplications` | method | function | $oauthApplications | Looks up applications with a bot-owner check and strips clientSecret from each item. |
| `@fluxerjs/core#Client.fetchStickerMetadata` | method | function | $stickerMetadata | Returns normalized metadata by sticker ID. |
| `@fluxerjs/core#Client.fetchStickerSource` | method | function | $stickerSource | $stickerSource looks up the source of the sticker through an authorized resource. |
| `@fluxerjs/core#Client.getOrCreateUser` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client.guilds` | property | equivalent | $guild, $selfGuilds | Normalized read of the current guild or of the bot's guilds under an owner guard. |
| `@fluxerjs/core#Client.instance` | property | equivalent | $instanceInfo | A normalized description of the resolved instance, including discovery and endpoints. |
| `@fluxerjs/core#Client.isReady` | method | function | $botReadiness | Returns ready, readyAt and uptimeMs of the current runtime. |
| `@fluxerjs/core#Client.logger` | property | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/core#Client.login` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#Client.off` | method | excluded | lifecycle | Arbitrary listeners on the SDK object stay in the native lifecycle; scripts use declarative events mapped in the events area. |
| `@fluxerjs/core#Client.on` | method | excluded | lifecycle | Arbitrary listeners on the SDK object stay in the native lifecycle; scripts use declarative events mapped in the events area. |
| `@fluxerjs/core#Client.once` | method | excluded | lifecycle | Arbitrary listeners on the SDK object stay in the native lifecycle; scripts use declarative events mapped in the events area. |
| `@fluxerjs/core#Client.options` | property | excluded | credentials | Client configuration may contain a token and authentication state; do not expose it to scripts. |
| `@fluxerjs/core#Client.preloadMessages` | method | function | $preloadMessages | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Client.preloadMessagesAlt` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Client.readyAt` | property | function | $botReadiness | Returns ready, readyAt and uptimeMs of the current runtime. |
| `@fluxerjs/core#Client.refreshAttachmentUrls` | method | function | $refreshAttachmentUrls | $refreshAttachmentUrls validates a size-limited batch of URLs and uses the authorized instance resource. |
| `@fluxerjs/core#Client.requestChannelMemberCounts` | method | function | $channelCounts | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Client.requestForumUnreads` | method | function | $requestForumUnreads | Request validated per forum/post with authorized read access in the current guild. |
| `@fluxerjs/core#Client.requestGuildCounts` | method | function | $requestGuildCounts | Request for the current guild with ManageGuild for author and bot. |
| `@fluxerjs/core#Client.requestGuildMembers` | method | function | $requestGatewayMembers, $fetchGatewayMembers | Validated and bounded request, with ManageGuild for author and bot; includes an awaitable version. |
| `@fluxerjs/core#Client.resolveEmoji` | method | function | $resolveEmoji | Resolves a textual emoji and takes the guild into account when available. |
| `@fluxerjs/core#Client.rest` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Client.searchDiscoveryGuilds` | method | function | $searchDiscoveryGuilds | $searchDiscoveryGuilds validates options and queries discovery through an authorized resource. |
| `@fluxerjs/core#Client.searchMessages` | method | equivalent | $searchMessagesAdvanced | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Client.sendToGateway` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/core#Client.static:fromDiscovery` | method | excluded | internal | A factory for native instances or configuration; scripts use normalized operations and values. |
| `@fluxerjs/core#Client.static:Routes` | accessor | excluded | raw-transport | Arbitrary authenticated REST routes would bypass ports and guards; use typed operations. |
| `@fluxerjs/core#Client.subscribeThreads` | method | function | $subscribeThreads | A declarative subscription in the current server requires bot-owner authorization and ManageGuild for both the author and the bot. |
| `@fluxerjs/core#Client.sweepMembers` | method | function | $sweepCache | Local cleanup with declarative scope/age filters depending on the bucket. |
| `@fluxerjs/core#Client.sweepMessages` | method | function | $sweepCache | Local cleanup with declarative scope/age filters depending on the bucket. |
| `@fluxerjs/core#Client.uptime` | accessor | function | $botReadiness | Returns ready, readyAt and uptimeMs of the current runtime. |
| `@fluxerjs/core#Client.user` | property | equivalent | $selfUser | Looks up the authenticated user as a normalized value; does not return ClientUser. |
| `@fluxerjs/core#Client.users` | property | equivalent | $user, $userProfile | Normalized lookups without exposing the SDK manager. |
| `@fluxerjs/core#Client.ws` | accessor | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#ClientCluster` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ClientCluster.add` | method | excluded | lifecycle | Starting or shutting down runtimes requires credentials and process coordination and is native-only. |
| `@fluxerjs/core#ClientCluster.addAll` | method | excluded | lifecycle | Starting or shutting down runtimes requires credentials and process coordination and is native-only. |
| `@fluxerjs/core#ClientCluster.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ClientCluster.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#ClientCluster.emit` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#ClientCluster.get` | method | equivalent | $clusterInfo | Filters the snapshot by ID; finding a result is equivalent to has, without returning a bot, client, or errors. |
| `@fluxerjs/core#ClientCluster.has` | method | equivalent | $clusterInfo | Filters the snapshot by ID; finding a result is equivalent to has, without returning a bot, client, or errors. |
| `@fluxerjs/core#ClientCluster.off` | method | excluded | lifecycle | Arbitrary supervisor listeners belong to the native lifecycle. |
| `@fluxerjs/core#ClientCluster.on` | method | excluded | lifecycle | Arbitrary supervisor listeners belong to the native lifecycle. |
| `@fluxerjs/core#ClientCluster.once` | method | excluded | lifecycle | Arbitrary supervisor listeners belong to the native lifecycle. |
| `@fluxerjs/core#ClientCluster.remove` | method | excluded | lifecycle | Starting or shutting down runtimes requires credentials and process coordination and is native-only. |
| `@fluxerjs/core#ClientCluster.restart` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#ClientCluster.runtimeValues` | method | equivalent | $clusterInfo | Bounded snapshot of IDs and status; creates no iterators and does not expose SDK runtimes. |
| `@fluxerjs/core#ClientCluster.size` | accessor | function | $clusterInfo | Total in the sanitized snapshot, with an owner guard. |
| `@fluxerjs/core#ClientCluster.values` | method | equivalent | $clusterInfo | Bounded snapshot of IDs and status; creates no iterators and does not expose SDK runtimes. |
| `@fluxerjs/core#ClientUser` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ClientUser.bulkDeleteMyMessagesInGuild` | method | function | $deleteMyMessages | Request without password/MFA/WebAuthn; requires bot owner and ManageMessages for author and bot in the current guild. If the guild requires sudo, the operation fails. |
| `@fluxerjs/core#ClientUser.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#ClientUser.fetch` | method | function | $selfUser | Normalized authenticated user, with a bot owner guard. |
| `@fluxerjs/core#ClientUser.fetchGuilds` | method | function | $selfGuilds | Authenticated guilds with optional counts under a bot owner guard. |
| `@fluxerjs/core#ClientUser.leaveGuild` | method | function | $selfLeaveGuild | Leaves the current guild without sudo credentials; requires guild owner and bot owner. |
| `@fluxerjs/core#ClientUser.setPresence` | method | function | $setPresence | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.awaitReactions` | method | equivalent | $collectReactions | A finite window with declarative filters and a normalized result, without an SDK instance. |
| `@fluxerjs/core#Message.createReactionCollector` | method | equivalent | $collectReactions | A finite window with declarative filters and a normalized result, without an SDK instance. |
| `@fluxerjs/core#MessageCollector` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessageCollector.channelId` | property | equivalent | $collectMessages | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#MessageCollector.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#MessageCollector.collected` | property | equivalent | $collectMessages | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#MessageCollector.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#MessageCollector.emit` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#MessageCollector.on` | method | excluded | lifecycle | Does not run arbitrary listeners on the SDK instance; bounded collection returns items without callbacks. |
| `@fluxerjs/core#MessageCollector.options` | property | equivalent | $collectMessages | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#MessageCollector.static:awaitMessages` | method | equivalent | $collectMessages | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#MessageCollector.stop` | method | equivalent | $collectMessages | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#MessageManager.get` | method | function | $cachedMessage | Looks up a normalized message in the current channel's cache, subject to read access checks. |
| `@fluxerjs/core#ReactionCollector` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ReactionCollector.channelId` | property | equivalent | $collectReactions | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#ReactionCollector.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#ReactionCollector.collected` | property | equivalent | $collectReactions | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#ReactionCollector.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ReactionCollector.emit` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/core#ReactionCollector.messageId` | property | equivalent | $collectReactions | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#ReactionCollector.on` | method | excluded | lifecycle | Does not run arbitrary listeners on the SDK instance; bounded collection returns items without callbacks. |
| `@fluxerjs/core#ReactionCollector.options` | property | equivalent | $collectReactions | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#ReactionCollector.static:awaitReactions` | method | equivalent | $collectReactions | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#ReactionCollector.stop` | method | equivalent | $collectReactions | Uses the current channel and declarative filters and returns the final result; stops at the deadline, upon reaching the maximum, or when the context is canceled. |
| `@fluxerjs/core#Webhook.deleteMessage` | method | function | $deleteWebhookMessage | Webhook message under ManageWebhooks for author and bot, without exposing the token to the script. |
| `@fluxerjs/core#Webhook.editMessage` | method | function | $editWebhookMessage | Webhook message under ManageWebhooks for author and bot, without exposing the token to the script. |
| `@fluxerjs/core#Webhook.fetchMessage` | method | function | $fetchWebhookMessage | Webhook message under ManageWebhooks for author and bot, without exposing the token to the script. |
| `@fluxerjs/rest#AttachmentData` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#AttachmentPayload` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#buildFormData` | function | excluded | raw-transport | A raw HTTP transport helper; use typed operations and the attachment/HTTP policies. |
| `@fluxerjs/rest#closeSharedFetch` | function | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/rest#DEFAULT_API` | variable | function | $restDefaults | Snapshot of SDK defaults without access to the REST transport. |
| `@fluxerjs/rest#DEFAULT_LOCALE` | variable | function | $restDefaults | Snapshot of SDK defaults without access to the REST transport. |
| `@fluxerjs/rest#DEFAULT_USER_AGENT` | variable | function | $restDefaults | Snapshot of SDK defaults without access to the REST transport. |
| `@fluxerjs/rest#DEFAULT_VERSION` | variable | function | $restDefaults | Snapshot of SDK defaults without access to the REST transport. |
| `@fluxerjs/rest#RateLimitManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/rest#RateLimitManager.getBucket` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.getGlobalReset` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.getWaitTime` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.prune` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.setBucket` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.setGlobalReset` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.size` | accessor | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitManager.updateFromHeaders` | method | equivalent | $restRateLimits | Isolated and bounded simulation; neither reads nor changes the bot's transport limits. |
| `@fluxerjs/rest#RateLimitState` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#RequestManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/rest#RequestManager.baseUrl` | accessor | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#RequestManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/rest#RequestManager.getToken` | method | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/rest#RequestManager.request` | method | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#RequestManager.setToken` | method | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/rest#RequestOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#REST` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/rest#REST.baseUrl` | accessor | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#REST.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/rest#REST.delete` | method | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#REST.get` | method | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#REST.patch` | method | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#REST.post` | method | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#REST.put` | method | excluded | raw-transport | A generic authenticated request bypasses guards; scripts use authorized-operation ports. |
| `@fluxerjs/rest#REST.setToken` | method | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/rest#REST.static:Routes` | accessor | excluded | raw-transport | Arbitrary authenticated REST routes would bypass ports and guards; use typed operations. |
| `@fluxerjs/rest#REST.token` | accessor | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/rest#RestOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#RESTOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#RetryPolicy` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#RetryPolicyContext` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/rest#Routes` | variable | excluded | raw-transport | Arbitrary authenticated REST routes would bypass ports and guards; use typed operations. |
| `@fluxerjs/rest#sharedFetch` | function | excluded | raw-transport | A raw HTTP transport helper; use typed operations and the attachment/HTTP policies. |
| `@fluxerjs/sharding-redis#RedisBroker` | class | excluded | data-only | Class identity is not a script operation; distributed infrastructure is configured natively. |
| `@fluxerjs/sharding-redis#RedisBroker.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding-redis#RedisBroker.destroy` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisBroker.publish` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisBroker.subscribe` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisBrokerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator` | class | excluded | data-only | Class identity is not a script operation; distributed infrastructure is configured natively. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.claim` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.destroy` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.getPlan` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.heartbeat` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.hostId` | property | excluded | internal | Operational host identity belongs to the native supervisor and must not be manipulated by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.onPlanChange` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.publishReshard` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinator.release` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisClusterCoordinatorOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding-redis#RedisSessionStore` | class | excluded | data-only | Class identity is not a script operation; distributed infrastructure is configured natively. |
| `@fluxerjs/sharding-redis#RedisSessionStore.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding-redis#RedisSessionStore.retrieveSessionInfo` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisSessionStore.updateSessionInfo` | method | excluded | lifecycle | Lifecycle, distributed coordination, and gateway sessions are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding-redis#RedisSessionStoreOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#attachShardClientUtil` | function | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#BETA_SHARDING_WARNING` | variable | excluded | internal | Native supervision protocol marker/notice; no product operation. |
| `@fluxerjs/sharding#ClusterManagerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#createEnvelope` | function | excluded | internal | The IPC envelope and nonce belong to the supervisor, not to the scripting language. |
| `@fluxerjs/sharding#IBroker` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#IClusterCoordinator` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#IPC_MARKER` | variable | excluded | internal | Native supervision protocol marker/notice; no product operation. |
| `@fluxerjs/sharding#IpcEnvelope` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#IpcOp` | enum | excluded | internal | Native supervision protocol marker/notice; no product operation. |
| `@fluxerjs/sharding#isIpcEnvelope` | function | excluded | internal | The IPC envelope and nonce belong to the supervisor, not to the scripting language. |
| `@fluxerjs/sharding#nextNonce` | function | excluded | internal | The IPC envelope and nonce belong to the supervisor, not to the scripting language. |
| `@fluxerjs/sharding#ParentIdentifyThrottler` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/sharding#ParentIdentifyThrottler.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding#ParentIdentifyThrottler.waitForIdentify` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ReshardPlan` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#ShardClientUtil` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/sharding#ShardClientUtil.broadcastEval` | method | excluded | eval | Executes arbitrary JavaScript, violating the language's no-eval rule. |
| `@fluxerjs/sharding#ShardClientUtil.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding#ShardClientUtil.count` | property | function | $shardInfo | Snapshot of the current runtime's shards, without the IPC utility. |
| `@fluxerjs/sharding#ShardClientUtil.fetchClientValues` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/sharding#ShardClientUtil.id` | accessor | function | $shardInfo | Snapshot of the current runtime's shards, without the IPC utility. |
| `@fluxerjs/sharding#ShardClientUtil.ids` | property | function | $shardInfo | Snapshot of the current runtime's shards, without the IPC utility. |
| `@fluxerjs/sharding#ShardClientUtil.notifyReady` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardClientUtil.requestSpawnToken` | method | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/sharding#ShardClientUtil.respawn` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardClientUtil.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/sharding#ShardClientUtil.shardIdForGuildId` | method | function | $shardIdForGuild | Routing by snowflake and total shard count. |
| `@fluxerjs/sharding#ShardClientUtilOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#ShardingManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/sharding#ShardingManager.broadcastEval` | method | excluded | eval | Executes arbitrary JavaScript, violating the language's no-eval rule. |
| `@fluxerjs/sharding#ShardingManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding#ShardingManager.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardingManager.fetchClientValues` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/sharding#ShardingManager.file` | property | excluded | internal | The supervisor's entry path is potentially sensitive and is not needed for routing. |
| `@fluxerjs/sharding#ShardingManager.respawnAll` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardingManager.respawnShard` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardingManager.shardCount` | accessor | equivalent | $shardInfo | Logical total published in the context, without exposing the supervisor. |
| `@fluxerjs/sharding#ShardingManager.shards` | property | excluded | raw-transport | The supervisor table contains process objects and IPC control; scripts see local IDs via $shardInfo. |
| `@fluxerjs/sharding#ShardingManager.spawn` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardingManager.token` | property | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/sharding#ShardingManagerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#ShardingMode` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#ShardLease` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/sharding#ShardProcess` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/sharding#ShardProcess.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/sharding#ShardProcess.eval` | method | excluded | eval | Executes arbitrary JavaScript, violating the language's no-eval rule. |
| `@fluxerjs/sharding#ShardProcess.fetchClientValue` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/sharding#ShardProcess.id` | property | equivalent | $shardInfo | ID and shards reported for the current process without enumerating sibling process objects. |
| `@fluxerjs/sharding#ShardProcess.kill` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardProcess.readyAt` | accessor | excluded | internal | The supervisor timestamp is not published to the worker; $botReadiness exposes only the local timestamp. |
| `@fluxerjs/sharding#ShardProcess.respawn` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardProcess.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/sharding#ShardProcess.shardIds` | accessor | equivalent | $shardInfo | ID and shards reported for the current process without enumerating sibling process objects. |
| `@fluxerjs/sharding#ShardProcess.spawn` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/sharding#ShardProcessOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#BuildShardingStrategy` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#BuildShardingStrategyFn` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#DEFAULT_GUILDS_PER_SHARD` | variable | function | $gatewayConstants | Public SDK constants without access to the active gateway. |
| `@fluxerjs/ws#DEFAULT_RESUME_TTL_MS` | variable | function | $gatewayConstants | Public SDK constants without access to the active gateway. |
| `@fluxerjs/ws#GatewayCloseCodes` | variable | function | $gatewayConstants | Public SDK constants without access to the active gateway. |
| `@fluxerjs/ws#getDefaultWebSocket` | function | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#getDefaultWebSocketSync` | function | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#guildMatchesShard` | function | function | $guildMatchesShard | Compares server and shard routing numerically. |
| `@fluxerjs/ws#IIdentifyThrottler` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#ISessionStore` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#IShardingStrategy` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#isSessionInfoFresh` | function | equivalent | $gatewaySessionFresh | The resume window is calculated from timestamps without reading the session or credentials. |
| `@fluxerjs/ws#MAX_GUILDS_PER_SHARD` | variable | function | $gatewayConstants | Public SDK constants without access to the active gateway. |
| `@fluxerjs/ws#MAX_SHARD_COUNT` | variable | function | $gatewayConstants | Public SDK constants without access to the active gateway. |
| `@fluxerjs/ws#MemorySessionStore` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/ws#MemorySessionStore.clear` | method | excluded | credentials | Session and resume state are stored by the native gateway, not by the script. |
| `@fluxerjs/ws#MemorySessionStore.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/ws#MemorySessionStore.retrieveSessionInfo` | method | excluded | credentials | Session and resume state are stored by the native gateway, not by the script. |
| `@fluxerjs/ws#MemorySessionStore.updateSessionInfo` | method | excluded | credentials | Session and resume state are stored by the native gateway, not by the script. |
| `@fluxerjs/ws#narrowGatewayPayload` | function | function | $normalizeGatewayPayload | Normalizes only the script's own values; neither receives nor sends gateway traffic. |
| `@fluxerjs/ws#recommendedShardCount` | function | function | $recommendedShardCount | Calculates the recommended shard count using bounded arguments. |
| `@fluxerjs/ws#SessionInfo` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#shardIdForGuild` | function | function | $shardIdForGuild | Routing by snowflake and total shard count. |
| `@fluxerjs/ws#ShardStatus` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#shouldReconnectOnClose` | function | function | $gatewayShouldReconnect | Classifies a close code without reconnecting. |
| `@fluxerjs/ws#SimpleIdentifyThrottler` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/ws#SimpleIdentifyThrottler.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/ws#SimpleIdentifyThrottler.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#SimpleIdentifyThrottler.waitForIdentify` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#SimpleIdentifyThrottlerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#SimpleShardingStrategy` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/ws#SimpleShardingStrategy.connect` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#SimpleShardingStrategy.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/ws#SimpleShardingStrategy.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#SimpleShardingStrategy.fetchStatus` | method | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#SimpleShardingStrategy.getPing` | method | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#SimpleShardingStrategy.getShard` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#SimpleShardingStrategy.getShards` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#SimpleShardingStrategy.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#SimpleShardingStrategy.spawn` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#SimpleShardingStrategyContext` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#WebSocketConstructor` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#WebSocketLike` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#WebSocketManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/ws#WebSocketManager.connect` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WebSocketManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/ws#WebSocketManager.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WebSocketManager.fetchStatus` | method | function | $gatewayStatus | Authorized snapshot of status, URL, total and latency without exposing WebSocketManager. |
| `@fluxerjs/ws#WebSocketManager.getGatewayUrl` | method | function | $gatewayStatus | Authorized snapshot of status, URL, total and latency without exposing WebSocketManager. |
| `@fluxerjs/ws#WebSocketManager.getIdentifyThrottler` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketManager.getOptions` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketManager.getSessionStore` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketManager.getShard` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketManager.getShardCount` | method | function | $gatewayStatus | Authorized snapshot of status, URL, total and latency without exposing WebSocketManager. |
| `@fluxerjs/ws#WebSocketManager.getShards` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketManager.ping` | accessor | function | $gatewayStatus | Authorized snapshot of status, URL, total and latency without exposing WebSocketManager. |
| `@fluxerjs/ws#WebSocketManager.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketManagerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#WebSocketManagerRest` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#WebSocketShard` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/ws#WebSocketShard.connect` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WebSocketShard.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/ws#WebSocketShard.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WebSocketShard.handlePayload` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketShard.id` | accessor | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#WebSocketShard.ping` | accessor | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#WebSocketShard.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketShard.sequence` | accessor | excluded | internal | The protocol's resume sequence is maintained by the gateway. |
| `@fluxerjs/ws#WebSocketShard.session` | accessor | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WebSocketShard.status` | accessor | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#WebSocketShardOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/ws#WorkerShardingStrategy` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/ws#WorkerShardingStrategy.connect` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WorkerShardingStrategy.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/ws#WorkerShardingStrategy.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WorkerShardingStrategy.fetchStatus` | method | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#WorkerShardingStrategy.getPing` | method | equivalent | $gatewayStatus | Snapshot of IDs, status and available latency from the active strategy, without sockets or processes. |
| `@fluxerjs/ws#WorkerShardingStrategy.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/ws#WorkerShardingStrategy.spawn` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/ws#WorkerShardingStrategyOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |

## entities

| ID | Type | Status | Functions / exclusion | Justification |
|---|---|---|---|---|
| `@fluxerjs/builders#AttachmentBuilder` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/builders#AttachmentBuilder.attachment` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentBuilder.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/builders#AttachmentBuilder.description` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentBuilder.filename` | accessor | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentBuilder.name` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentBuilder.setDescription` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentBuilder.setName` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentBuilder.setSpoiler` | method | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/builders#AttachmentBuilder.spoiler` | property | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/builders#AttachmentBuilder.toFileData` | method | equivalent | $fileBase64, $sendAttachments | The declarative attachment is sent through the port; the adapter converts it to FileData. |
| `@fluxerjs/builders#AttachmentBuilder.toJSON` | method | equivalent | $fileBase64, $sendAttachments | The declarative attachment is sent through the port; the adapter converts it to FileData. |
| `@fluxerjs/builders#AttachmentBuilder.url` | property | equivalent | $sendAttachments, $object | A declarative attachment with an HTTP/HTTPS url and a name; the port handles download and upload within limits. |
| `@fluxerjs/builders#AttachmentMeta` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/builders#AttachmentMeta.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/builders#AttachmentMeta.description` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentMeta.filename` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentMeta.id` | property | equivalent | $sendAttachments, $loopIndex | The metadata ID is the index in the upload array; the adapter generates that index, available as $loopIndex when iterating over attachments. |
| `@fluxerjs/builders#AttachmentMeta.setDescription` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentMeta.setName` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/builders#AttachmentMeta.setSpoiler` | method | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/builders#AttachmentMeta.spoiler` | property | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/builders#AttachmentMeta.toJSON` | method | equivalent | $fileBase64, $sendAttachments | The declarative attachment is sent through the port; the adapter converts it to FileData. |
| `@fluxerjs/builders#EmbedBuilder` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/builders#EmbedBuilder.addFields` | method | equivalent | $embed, $fields | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.data` | property | equivalent | $embedFromObject | Converts from a validated embed object and discards response-only fields. |
| `@fluxerjs/builders#EmbedBuilder.setAuthor` | method | equivalent | $embed, $author | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setColor` | method | equivalent | $embed, $color | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setDescription` | method | equivalent | $embed, $description | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setFields` | method | equivalent | $embed, $fields | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setFooter` | method | equivalent | $embed, $footer | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setImage` | method | equivalent | $embed, $image | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setThumbnail` | method | equivalent | $embed, $thumbnail | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setTimestamp` | method | equivalent | $embed, $embedTimestamp | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setTitle` | method | equivalent | $embed, $title | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.setURL` | method | equivalent | $embed, $url | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/builders#EmbedBuilder.spliceFields` | method | equivalent | $embedFromObject, $prop, $arraySlice, $arrayConcat, $fields, $jsonMerge | Copy the fields, concatenate prefix + new fields + suffix, and validate with embedFromObject; this does not mutate the builder. |
| `@fluxerjs/builders#EmbedBuilder.static:from` | method | equivalent | $embedFromObject | Converts from a validated embed object and discards response-only fields. |
| `@fluxerjs/builders#EmbedBuilder.toJSON` | method | equivalent | $embedFromObject | Converts from a validated embed object and discards response-only fields. |
| `@fluxerjs/builders#MessagePayload` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/builders#MessagePayload.addEmbed` | method | equivalent | $embeds, $addEmbed, $jsonMerge, $reply | Validated embed list composed into the send payload. |
| `@fluxerjs/builders#MessagePayload.data` | property | equivalent | $object, $jsonMerge, $reply | Declarative payload validated on send instead of a mutable instance. |
| `@fluxerjs/builders#MessagePayload.setAllowedMentions` | method | equivalent | $object, $jsonMerge, $reply | Typed allowedMentions payload; relaxing mentions requires authorization. |
| `@fluxerjs/builders#MessagePayload.setAttachments` | method | equivalent | $sendAttachments | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/builders#MessagePayload.setContent` | method | equivalent | $object, $reply, $sendMessage | Object with content sent via $reply/$sendMessage; respects limits and validation. |
| `@fluxerjs/builders#MessagePayload.setEmbeds` | method | equivalent | $embeds, $addEmbed, $jsonMerge, $reply | Validated embed list composed into the send payload. |
| `@fluxerjs/builders#MessagePayload.setFlags` | method | equivalent | $messageOptions | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/builders#MessagePayload.setReply` | method | equivalent | $reply | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/builders#MessagePayload.setTTS` | method | equivalent | $messageOptions | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/builders#MessagePayload.static:create` | method | excluded | internal | An SDK instance factory; compose a declarative payload instead of constructing an SDK object. |
| `@fluxerjs/builders#MessagePayload.toJSON` | method | equivalent | $object, $jsonMerge, $reply | Declarative payload validated on send instead of a mutable instance. |
| `@fluxerjs/core#AnnouncementChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#AnnouncementChannel.fetchFollowerStats` | method | function | $announcementFollowerStats | $announcementFollowerStats queries the authorized resource for the announcement channel in the current server. |
| `@fluxerjs/core#AnnouncementChannel.follow` | method | function | $followAnnouncement | $followAnnouncement follows an announcement channel through an authorized port, with ManageWebhooks in both channels. |
| `@fluxerjs/core#AttachmentBuilder` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#AttachmentBuilder.attachment` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentBuilder.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#AttachmentBuilder.description` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentBuilder.filename` | accessor | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentBuilder.name` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentBuilder.setDescription` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentBuilder.setName` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentBuilder.setSpoiler` | method | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/core#AttachmentBuilder.spoiler` | property | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/core#AttachmentBuilder.toFileData` | method | equivalent | $fileBase64, $sendAttachments | The declarative attachment is sent through the port; the adapter converts it to FileData. |
| `@fluxerjs/core#AttachmentBuilder.toJSON` | method | equivalent | $fileBase64, $sendAttachments | The declarative attachment is sent through the port; the adapter converts it to FileData. |
| `@fluxerjs/core#AttachmentBuilder.url` | property | equivalent | $sendAttachments, $object | A declarative attachment with an HTTP/HTTPS url and a name; the port handles download and upload within limits. |
| `@fluxerjs/core#AttachmentMeta` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#AttachmentMeta.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#AttachmentMeta.description` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentMeta.filename` | property | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentMeta.id` | property | equivalent | $sendAttachments, $loopIndex | The metadata ID is the index in the upload array; the adapter generates that index, available as $loopIndex when iterating over attachments. |
| `@fluxerjs/core#AttachmentMeta.setDescription` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentMeta.setName` | method | equivalent | $fileBase64, $sendAttachments | A declarative attachment carries bytes, a name, and a description; the adapter handles upload when sending. |
| `@fluxerjs/core#AttachmentMeta.setSpoiler` | method | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/core#AttachmentMeta.spoiler` | property | equivalent | $fileBase64, $sendAttachments | Boolean spoiler on a declarative URL/base64 attachment; the adapter normalizes flags/name, without a mutable SDK object. |
| `@fluxerjs/core#AttachmentMeta.toJSON` | method | equivalent | $fileBase64, $sendAttachments | The declarative attachment is sent through the port; the adapter converts it to FileData. |
| `@fluxerjs/core#Base` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Base.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#CategoryChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Channel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Channel._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Channel.acknowledgePins` | method | function | $acknowledgePins | Updates the pin read state only in the current channel, requiring ReadMessageHistory for both the author and the bot, or participation in the DM. |
| `@fluxerjs/core#Channel.bulkDelete` | method | function | $bulkDelete | Authorized deletion of 1 to 100 IDs, with deduplication and preservation of the partial response. |
| `@fluxerjs/core#Channel.bulkDeleteMyMessages` | method | equivalent | $bulkDeleteMyMessages | Deletion is limited to the bot's messages within a window of up to 100 messages; no global route or session sudo is available, and both the author and the bot need ManageMessages. |
| `@fluxerjs/core#Channel.canSendMessage` | method | equivalent | $canSend | Queries effective permissions to send messages in a channel in the current server. |
| `@fluxerjs/core#Channel.clearReadState` | method | function | $clearReadState | Clears read state only for the current channel, with author and bot authorization or DM participation. |
| `@fluxerjs/core#Channel.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Channel.completeAttachmentUploads` | method | equivalent | $sendAttachments | Uploads are resolved within declarative attachment sending, without exposing session URLs. |
| `@fluxerjs/core#Channel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Channel.createdAt` | accessor | equivalent | $channel | The $channel reader exposes createdAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Channel.createdTimestamp` | accessor | equivalent | $channel | $channel exposes createdTimestamp in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Channel.delete` | method | function | $deleteChannel | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Channel.icon` | property | equivalent | $channel | $channel exposes icon in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Channel.id` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Channel.isAnnouncement` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isCategory` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isDM` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isForum` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isGuild` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isLink` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isMedia` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isPersonalNotes` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isText` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isTextBased` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isThread` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.isVoice` | method | equivalent | $channel, $prop, $eq, $or | Compare ChannelInfo.type with the public ChannelType values; the presence of guildID distinguishes server channels. |
| `@fluxerjs/core#Channel.lastPinTimestamp` | property | equivalent | $channel | $channel exposes lastPinTimestamp in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Channel.messages` | accessor | equivalent | $messages | List normalized channel messages instead of exposing a mutable manager. |
| `@fluxerjs/core#Channel.name` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Channel.partial` | property | equivalent | $channel | $channel exposes partial in the normalized object and through property lookup; missing values are returned as empty values. |
| `@fluxerjs/core#Channel.requestAttachmentUploads` | method | equivalent | $sendAttachments | Uploads are resolved within declarative attachment sending, without exposing session URLs. |
| `@fluxerjs/core#Channel.static:createDM` | method | excluded | internal | A factory for native instances or configuration; scripts use normalized operations and values. |
| `@fluxerjs/core#Channel.static:from` | method | excluded | internal | A factory for native instances or configuration; scripts use normalized operations and values. |
| `@fluxerjs/core#Channel.static:fromOrCreate` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Channel.toString` | method | equivalent | $mention | Formats the mention using the numeric ID. |
| `@fluxerjs/core#Channel.type` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Channel.uploadAttachmentsForSend` | method | equivalent | $sendAttachments | Uploads are resolved within declarative attachment sending, without exposing session URLs. |
| `@fluxerjs/core#ChannelManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ChannelManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ChannelManager.fetch` | method | function | $channel | Looks up a channel by ID through the channels.get resource; distinct from listing channels with $channels. |
| `@fluxerjs/core#ChannelManager.fetchMessage` | method | equivalent | $fetchMessage | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#ChannelManager.resolve` | method | equivalent | $channel | Resolve a channel by ID through a normalized lookup; no mutable reference. |
| `@fluxerjs/core#ChannelManager.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/core#DMChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#DMChannel._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#DMChannel.addRecipient` | method | function | $addRecipient | Adds a recipient only to the current group DM, requiring the author's participation and owner authority; it never changes the bot. |
| `@fluxerjs/core#DMChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#DMChannel.edit` | method | equivalent | $editChannel | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#DMChannel.lastMessageId` | property | equivalent | $channel | $channel exposes lastMessageId in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#DMChannel.nicks` | property | equivalent | $channel | $channel exposes nicks in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#DMChannel.ownerId` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#DMChannel.pinInList` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#DMChannel.purgeMessages` | method | excluded | credentials | In SDK 3.3.0 this route exclusively deletes personal notes (type 999), which depend on a user session; the authorized resource rejects that channel and does not expose sudo or the session to scripts. |
| `@fluxerjs/core#DMChannel.recipients` | property | equivalent | $channel, $user | recipientIDs provides IDs; $user resolves each recipient's public data. |
| `@fluxerjs/core#DMChannel.removeRecipient` | method | function | $removeRecipient | Removes a recipient only from the current group DM; removing others requires owner, leaving oneself requires participation, the bot is protected. |
| `@fluxerjs/core#DMChannel.unpinFromList` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#EmbedBuilder` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#EmbedBuilder.addFields` | method | equivalent | $embed, $fields | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.data` | property | equivalent | $embedFromObject | Converts from a validated embed object and discards response-only fields. |
| `@fluxerjs/core#EmbedBuilder.setAuthor` | method | equivalent | $embed, $author | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setColor` | method | equivalent | $embed, $color | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setDescription` | method | equivalent | $embed, $description | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setFields` | method | equivalent | $embed, $fields | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setFooter` | method | equivalent | $embed, $footer | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setImage` | method | equivalent | $embed, $image | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setThumbnail` | method | equivalent | $embed, $thumbnail | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setTimestamp` | method | equivalent | $embed, $embedTimestamp | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setTitle` | method | equivalent | $embed, $title | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.setURL` | method | equivalent | $embed, $url | Combine typed parts in $embed without a mutable builder. |
| `@fluxerjs/core#EmbedBuilder.spliceFields` | method | equivalent | $embedFromObject, $prop, $arraySlice, $arrayConcat, $fields, $jsonMerge | Copy the fields, concatenate prefix + new fields + suffix, and validate with embedFromObject; this does not mutate the builder. |
| `@fluxerjs/core#EmbedBuilder.static:from` | method | equivalent | $embedFromObject | Converts from a validated embed object and discards response-only fields. |
| `@fluxerjs/core#EmbedBuilder.toJSON` | method | equivalent | $embedFromObject | Converts from a validated embed object and discards response-only fields. |
| `@fluxerjs/core#ForumChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ForumChannel._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#ForumChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ForumChannel.defaultForumLayout` | property | equivalent | $channel | $channel exposes defaultForumLayout in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ForumChannel.setDefaultForumLayout` | method | function | $setDefaultForumLayout | Sets the layout to default/list/grid or clears the override, requiring ManageChannels for both the author and the bot in the current server. |
| `@fluxerjs/core#Guild` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Guild._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Guild.adjustMemberCount` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Guild.afkChannelId` | property | equivalent | $guild | $guild exposes afkChannelId in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.afkTimeout` | property | equivalent | $guild | $guild exposes afkTimeout in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.applyForDiscovery` | method | function | $applyForDiscovery | $applyForDiscovery operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.available` | property | equivalent | $guild | $guild exposes available in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.ban` | method | function | $ban | Moderation authorized through $ban; shared guards. |
| `@fluxerjs/core#Guild.banner` | property | equivalent | $guild | $guild exposes banner in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.bannerHeight` | property | equivalent | $guild | $guild exposes bannerHeight in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.bannerURL` | method | function | $guildBanner | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.bannerWidth` | property | equivalent | $guild | $guild exposes bannerWidth in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.channels` | property | equivalent | $channels | List normalized channels instead of the mutable manager. |
| `@fluxerjs/core#Guild.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Guild.cloneEmoji` | method | function | $cloneEmoji | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.cloneSticker` | method | function | $cloneSticker | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Guild.contentWarningLevel` | property | equivalent | $guild | $guild exposes contentWarningLevel in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.contentWarningText` | property | equivalent | $guild | $guild exposes contentWarningText in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.createChannel` | method | equivalent | $createChannel | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.createdAt` | accessor | equivalent | $guild, $prop, $date | Derive the date from GuildInfo.createdTimestamp. |
| `@fluxerjs/core#Guild.createdTimestamp` | accessor | equivalent | $guild, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Guild.createEmoji` | method | function | $createEmoji | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.createEmojisBulk` | method | function | $createEmojisBulk | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.createRole` | method | equivalent | $createRole | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.createSticker` | method | function | $createSticker | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.createStickersBulk` | method | function | $createStickersBulk | $createStickersBulk operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.defaultMessageNotifications` | property | equivalent | $guild | $guild exposes defaultMessageNotifications in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.delete` | method | excluded | lifecycle | Irreversible server destruction remains outside the authority of scripts; only the native lifecycle can perform this operation. |
| `@fluxerjs/core#Guild.disabledOperations` | property | equivalent | $guild | $guild exposes disabledOperations in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.edit` | method | function | $editGuild | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.editDiscoveryApplication` | method | function | $editDiscoveryApplication | $editDiscoveryApplication operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.editVanityURL` | method | equivalent | $setVanity | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.embedSplash` | property | equivalent | $guild | $guild exposes embedSplash in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.emojis` | property | equivalent | $emojis | List normalized emojis instead of the mutable manager. |
| `@fluxerjs/core#Guild.explicitContentFilter` | property | equivalent | $guild | $guild exposes explicitContentFilter in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.features` | property | equivalent | $guild, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Guild.fetchActiveThreads` | method | equivalent | $activeThreads | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchAuditLogs` | method | equivalent | $auditLogs | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchBan` | method | function | $banInfo | $banInfo looks up an individual ban in the current server, requiring BanMembers for both the author and the bot. |
| `@fluxerjs/core#Guild.fetchBans` | method | equivalent | $bans | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchChannels` | method | function | $channels | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.fetchDiscoveryStatus` | method | function | $discoveryStatus | $discoveryStatus operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.fetchEmoji` | method | equivalent | $emoji | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchEmojis` | method | equivalent | $emojis | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchInvite` | method | function | $invite | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.fetchInvites` | method | function | $invites | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.fetchMe` | method | equivalent | $guildMe | Looks up the bot's member record in the current server and returns a normalized value, without exposing an SDK instance or mutable cache. |
| `@fluxerjs/core#Guild.fetchMember` | method | equivalent | $member | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchRole` | method | equivalent | $role | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchRoles` | method | equivalent | $roles | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchSticker` | method | equivalent | $sticker | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchStickers` | method | equivalent | $stickers | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.fetchVanityURL` | method | function | $vanity | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.fetchWebhooks` | method | equivalent | $webhooks | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Guild.icon` | property | equivalent | $guild | $guild exposes icon in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.iconURL` | method | function | $guildIcon | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.id` | property | equivalent | $guild, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Guild.kick` | method | function | $kick | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.memberCount` | property | equivalent | $guild, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Guild.members` | property | equivalent | $members | List normalized members instead of the mutable manager. |
| `@fluxerjs/core#Guild.messageHistoryCutoff` | property | equivalent | $guild | $guild exposes messageHistoryCutoff in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.mfaLevel` | property | equivalent | $guild | $guild exposes mfaLevel in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.name` | property | equivalent | $guild, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Guild.nsfw` | property | equivalent | $guild | $guild exposes nsfw in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.nsfwLevel` | property | equivalent | $guild | $guild exposes nsfwLevel in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.onlineCount` | property | equivalent | $guild | $guild exposes onlineCount in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.ownerId` | property | equivalent | $guild, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Guild.partial` | property | equivalent | $guild | $guild exposes partial in the normalized object and through property lookup; missing values are returned as empty values. |
| `@fluxerjs/core#Guild.permissions` | property | equivalent | $guild | The $guild reader exposes permissions through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Guild.resetRoleHoistPositions` | method | function | $resetRoleHoistPositions | $resetRoleHoistPositions operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.resolveRoleId` | method | equivalent | $role | $role[query;id] resolves an ID, mention, or name in the current server and returns only the normalized ID. |
| `@fluxerjs/core#Guild.roles` | property | equivalent | $roles | List normalized roles instead of the mutable manager. |
| `@fluxerjs/core#Guild.rulesChannelId` | property | equivalent | $guild | $guild exposes rulesChannelId in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.setChannelPositions` | method | function | $setChannelPositions | $setChannelPositions operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.setRoleHoistPositions` | method | function | $setRoleHoistPositions | $setRoleHoistPositions operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.setRolePositions` | method | function | $setRolePositions | $setRolePositions operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.splash` | property | equivalent | $guild | $guild exposes splash in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.splashCardAlignment` | property | equivalent | $guild | $guild exposes splashCardAlignment in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.splashHeight` | property | equivalent | $guild | $guild exposes splashHeight in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.splashURL` | method | equivalent | $guild | $guild exposes splashURL in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.splashWidth` | property | equivalent | $guild | $guild exposes splashWidth in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.stickers` | property | equivalent | $stickers | List normalized stickers instead of the mutable manager. |
| `@fluxerjs/core#Guild.systemChannelFlags` | property | equivalent | $guild | $guild exposes systemChannelFlags in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.systemChannelId` | property | equivalent | $guild | $guild exposes systemChannelId in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.toString` | method | equivalent | $guild | The name property returns the server's name as text. |
| `@fluxerjs/core#Guild.transferOwnership` | method | function | $transferOwnership | $transferOwnership operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#Guild.unban` | method | function | $unban | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Guild.vanityURLCode` | property | equivalent | $guild | $guild exposes vanityURLCode in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.verificationLevel` | property | equivalent | $guild | $guild exposes verificationLevel in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Guild.withdrawDiscoveryApplication` | method | function | $withdrawDiscoveryApplication | $withdrawDiscoveryApplication operates in the current server through an authorized port; it validates arguments and preserves errors without retrying mutations. |
| `@fluxerjs/core#GuildBan` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildBan.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#GuildBan.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildBan.expiresAt` | property | equivalent | $banInfo | The $banInfo reader exposes expiresAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildBan.guildId` | property | equivalent | $banInfo | The $banInfo reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildBan.reason` | property | equivalent | $bans, $prop, $arrayFind | BanInfo.reason is available in the authorized ban listing. |
| `@fluxerjs/core#GuildBan.unban` | method | function | $unban | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildBan.user` | property | equivalent | $banInfo | The $banInfo reader exposes user through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildChannel._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildChannel.applyEditPatch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildChannel.canSend` | method | equivalent | $canSend | Checks the bot's effective permissions to send in the current or given channel. |
| `@fluxerjs/core#GuildChannel.canSendMessage` | method | equivalent | $canSend | Checks effective permissions asynchronously instead of reading the SDK cache state. |
| `@fluxerjs/core#GuildChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildChannel.createInvite` | method | equivalent | $createInvite | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#GuildChannel.createWebhook` | method | equivalent | $createWebhook | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#GuildChannel.edit` | method | function | $editChannel | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildChannel.fetchInvites` | method | equivalent | $invites, $arrayFilter, $prop | Lists invites of the current guild with ManageGuild for author and bot; filtering by channelID selects the channel's invites, without an SDK manager. |
| `@fluxerjs/core#GuildChannel.fetchWebhooks` | method | equivalent | $webhooks | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#GuildChannel.guildId` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildChannel.name` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildChannel.parentId` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildChannel.permissionOverwrites` | property | equivalent | $channel | $channel exposes permissionOverwrites in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#GuildChannel.position` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildEmoji` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildEmoji._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildEmoji.animated` | property | equivalent | $emoji, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildEmoji.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#GuildEmoji.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildEmoji.createdAt` | accessor | equivalent | $emoji | The $emoji reader exposes createdAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildEmoji.createdTimestamp` | accessor | equivalent | $emoji | The $emoji reader exposes createdTimestamp through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildEmoji.delete` | method | function | $deleteEmoji | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildEmoji.edit` | method | function | $editEmoji | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildEmoji.guildId` | property | equivalent | $emoji | The $emoji reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildEmoji.id` | property | equivalent | $emoji, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildEmoji.identifier` | accessor | equivalent | $emoji | The $emoji reader exposes identifier through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildEmoji.name` | property | equivalent | $emoji, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildEmoji.toString` | method | equivalent | $emoji | The $emoji reader exposes mention through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildEmoji.url` | accessor | equivalent | $emoji | The $emoji reader exposes url through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildManager.delete` | method | excluded | lifecycle | Irreversible server destruction remains outside the authority of scripts; only the native lifecycle can perform this operation. |
| `@fluxerjs/core#GuildManager.fetch` | method | function | $guild | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildManager.resolve` | method | equivalent | $guild | Resolve a guild by ID through a normalized lookup. |
| `@fluxerjs/core#GuildMember` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildMember._clone` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildMember._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildMember.accentColor` | property | equivalent | $userProfile, $prop | Normalized guild/global profile via $userProfile; nullable properties. |
| `@fluxerjs/core#GuildMember.avatar` | property | equivalent | $member | $member exposes avatar in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#GuildMember.avatarURL` | method | function | $avatar | Looks up the avatar for a user/server without exposing the instance. |
| `@fluxerjs/core#GuildMember.ban` | method | function | $ban | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMember.bannable` | accessor | equivalent | $member | The $member reader exposes bannable through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildMember.banner` | property | equivalent | $userProfile, $prop | Normalized guild/global profile via $userProfile; nullable properties. |
| `@fluxerjs/core#GuildMember.bannerURL` | method | function | $userBanner | Looks up the banner for a user/server and returns null if absent. |
| `@fluxerjs/core#GuildMember.bio` | property | equivalent | $userProfile, $prop | Normalized guild/global profile via $userProfile; nullable properties. |
| `@fluxerjs/core#GuildMember.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#GuildMember.communicationDisabledUntil` | property | equivalent | $member, $prop | MemberInfo.timedOutUntil contains the timeout timestamp or null. |
| `@fluxerjs/core#GuildMember.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildMember.deaf` | property | equivalent | $member | $member exposes deaf in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#GuildMember.displayAvatarURL` | method | function | $avatar | Looks up the avatar for a user/server without exposing the instance. |
| `@fluxerjs/core#GuildMember.displayName` | accessor | equivalent | $member, $prop | MemberInfo.displayName preserves member.displayName, including the nickname. |
| `@fluxerjs/core#GuildMember.edit` | method | function | $editMember | Edits the nickname and/or roles in a single call; a reason is required, and author/bot permissions and member/role hierarchy are checked before calling the API. |
| `@fluxerjs/core#GuildMember.guild` | property | equivalent | $member, $guild | Resolves guildID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#GuildMember.id` | property | equivalent | $member, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildMember.joinedAt` | property | equivalent | $member, $prop, $date | Derive the date from MemberInfo.joinedTimestamp. |
| `@fluxerjs/core#GuildMember.kick` | method | function | $kick | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMember.kickable` | accessor | equivalent | $member | The $member reader exposes kickable through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildMember.mentionFlags` | property | equivalent | $member | $member exposes mentionFlags in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#GuildMember.moderatable` | accessor | equivalent | $member | The $member reader exposes moderatable through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildMember.move` | method | function | $moveMember | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMember.mute` | property | function | $muteMember | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMember.nick` | property | equivalent | $member, $prop | MemberInfo.nickname contains the nickname; null when there is no nickname. |
| `@fluxerjs/core#GuildMember.partial` | property | equivalent | $member | $member exposes partial in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#GuildMember.permissions` | accessor | equivalent | $member, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildMember.permissionsIn` | method | equivalent | $channelPermsOf | Gets the member's effective permissions in the current guild's channel. |
| `@fluxerjs/core#GuildMember.profileFlags` | property | equivalent | $member | $member exposes profileFlags in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#GuildMember.pronouns` | property | equivalent | $userProfile, $prop | Normalized guild/global profile via $userProfile; nullable properties. |
| `@fluxerjs/core#GuildMember.roles` | property | equivalent | $member, $prop | MemberInfo.roles is the normalized list of IDs; role objects are resolved via $role. |
| `@fluxerjs/core#GuildMember.timeout` | method | function | $timeout | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMember.toString` | method | equivalent | $mention | Formats the mention using the numeric ID. |
| `@fluxerjs/core#GuildMember.user` | property | equivalent | $member, $prop, $user | Look up UserInfo by member ID; do not expose a mutable reference. |
| `@fluxerjs/core#GuildMemberManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildMemberManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildMemberManager.fetch` | method | function | $member | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMemberManager.fetchMe` | method | equivalent | $guildMe | Looks up the bot's member record in the current server through the normalized port, without using the native cache. |
| `@fluxerjs/core#GuildMemberManager.me` | accessor | equivalent | $guildMe | A fresh lookup of the bot's member record replaces the cached reference and provides an optional property allowlist. |
| `@fluxerjs/core#GuildMemberManager.resolve` | method | equivalent | $member | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#GuildMemberManager.search` | method | function | $searchMembers | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMemberRoleManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildMemberRoleManager._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildMemberRoleManager.add` | method | function | $addRole | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMemberRoleManager.cache` | accessor | equivalent | $member, $prop, $roles, $arrayFilter, $arrayIncludes | Copy the IDs from MemberInfo.roles and use them to filter the normalized values from $roles; do not expose the mutable cache. |
| `@fluxerjs/core#GuildMemberRoleManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildMemberRoleManager.has` | method | function | $hasRole | Looks up a role through an authorized service. |
| `@fluxerjs/core#GuildMemberRoleManager.remove` | method | function | $removeRole | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildMemberRoleManager.roleIds` | accessor | equivalent | $member, $prop | MemberInfo.roles is the normalized list of IDs; role objects are resolved via $role. |
| `@fluxerjs/core#GuildMemberRoleManager.set` | method | function | $setMemberRoles | Replaces up to 100 roles; an empty array clears them; validates the batch, permissions, hierarchy and reason before mutating. |
| `@fluxerjs/core#GuildRoleManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildRoleManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildRoleManager.everyone` | accessor | equivalent | $roles, $arrayFind, $prop, $eq | Search $roles for the role whose id matches guildID. |
| `@fluxerjs/core#GuildSticker` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#GuildSticker._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#GuildSticker.animated` | property | equivalent | $sticker | The $sticker reader exposes animated through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildSticker.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#GuildSticker.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#GuildSticker.createdAt` | accessor | equivalent | $sticker | The $sticker reader exposes createdAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildSticker.createdTimestamp` | accessor | equivalent | $sticker | The $sticker reader exposes createdTimestamp through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildSticker.delete` | method | function | $deleteSticker | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildSticker.description` | property | equivalent | $sticker, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildSticker.edit` | method | function | $editSticker | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#GuildSticker.guildId` | property | equivalent | $sticker | The $sticker reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildSticker.id` | property | equivalent | $sticker, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildSticker.name` | property | equivalent | $sticker, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildSticker.nsfw` | property | equivalent | $sticker | The $sticker reader exposes nsfw through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#GuildSticker.tags` | property | equivalent | $sticker, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#GuildSticker.url` | accessor | equivalent | $sticker | The $sticker reader exposes url through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Invite.channelSnapshot` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes channelSnapshot through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Invite.code` | property | equivalent | $invite, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Invite.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Invite.createdAt` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes createdAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.delete` | method | function | $deleteInvite | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Invite.expiresAt` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes expiresAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.guildSnapshot` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes guildSnapshot through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.inviter` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes inviter through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.isGroupDM` | method | equivalent | $inviteInfo | The $inviteInfo reader exposes isGroupDM through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.isGuild` | method | equivalent | $inviteInfo | The $inviteInfo reader exposes isGuild through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.maxAge` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes maxAge through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.maxUses` | property | equivalent | $invite, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Invite.memberCount` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes memberCount through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.presenceCount` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes presenceCount through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.resolveChannel` | method | equivalent | $invite, $prop, $channel | The invite's channelID resolves via $channel. |
| `@fluxerjs/core#Invite.resolveGuild` | method | equivalent | $invite, $prop, $guild | The invite's guildID resolves via $guild. |
| `@fluxerjs/core#Invite.static:fetch` | method | equivalent | $inviteInfo | Looks up an invite explicitly by its code in the current server. |
| `@fluxerjs/core#Invite.temporary` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes temporary through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.type` | property | equivalent | $inviteInfo | The $inviteInfo reader exposes type through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Invite.url` | accessor | equivalent | $invite, $prop | InviteInfo.url is computed by the adapter. |
| `@fluxerjs/core#Invite.uses` | property | equivalent | $invite, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#LinkChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#LinkChannel.applyEditPatch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#LinkChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#LinkChannel.url` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#MediaChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Message` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Message._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Message._send` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Message.attachments` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Message.author` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes author through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.call` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes call through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.channel` | accessor | equivalent | $fetchMessage, $channel | Resolves channelID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#Message.channelId` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Message.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Message.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Message.content` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Message.createdAt` | property | equivalent | $fetchMessage, $prop, $date | Derive the date from MessageInfo.createdTimestamp. |
| `@fluxerjs/core#Message.crosspost` | method | function | $crosspost | $crosspost publishes an announcement message in the current channel through an authorized port. |
| `@fluxerjs/core#Message.delete` | method | function | $deleteMessage | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.deleteAttachment` | method | function | $deleteAttachment | Removes an attachment from the local message: authorship waives ManageMessages only for the actor's own message; other authorities are checked. |
| `@fluxerjs/core#Message.edit` | method | function | $editMessage | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.editedAt` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes editedAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.embeds` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Message.fetch` | method | equivalent | $fetchMessage | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.fetchCrosspostSource` | method | function | $crosspostSource | $crosspostSource looks up the normalized source of a crossposted message in the current channel. |
| `@fluxerjs/core#Message.fetchReactionUsers` | method | equivalent | $reactionUsers | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.fetchReactionUsersPage` | method | equivalent | $reactionUsersPage | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.flags` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes flags through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.guild` | accessor | equivalent | $fetchMessage, $guild | Resolves guildID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#Message.guildId` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.id` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Message.member` | accessor | equivalent | $fetchMessage, $member | Resolves authorID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#Message.mentionEveryone` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes mentionEveryone through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.mentionRoles` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes mentionRoles through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.mentions` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes mentions through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.messageReference` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes messageReference through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.messageSnapshots` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes messageSnapshots through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.nonce` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes nonce through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.nsfwEmojis` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes nsfwEmojis through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.partial` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes partial through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.pin` | method | function | $pin | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.pinned` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Message.react` | method | function | $react | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.reactions` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes reactions through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.referencedMessage` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes referencedMessage through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.removeAllReactions` | method | equivalent | $clearReactions | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.removeReaction` | method | equivalent | $removeReaction | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.removeReactionEmoji` | method | equivalent | $clearReactions | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.reply` | method | function | $reply | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.resolveChannel` | method | equivalent | $fetchMessage, $prop, $channel | The message's channelID resolves via $channel. |
| `@fluxerjs/core#Message.resolveGuild` | method | equivalent | $fetchMessage, $guild | Resolves guildID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#Message.send` | method | excluded | raw-transport | Raw object/transport or arbitrary introspection could bypass guards or reveal session state. |
| `@fluxerjs/core#Message.sendTo` | method | equivalent | $sendMessage | Sends content to another channel by ID and returns the new ID without depending on a Message instance; this is not implicit forwarding. |
| `@fluxerjs/core#Message.startThread` | method | equivalent | $createThread | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#Message.static:_createMessageBody` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Message.static:resolve` | method | equivalent | $fetchMessage | Looks up the message explicitly by channel and ID instead of resolving it implicitly from the cache. |
| `@fluxerjs/core#Message.stickers` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes stickers through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.thread` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes thread through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.tts` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes tts through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.type` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes type through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Message.unpin` | method | function | $unpin | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Message.webhookId` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes webhookId through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessageManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#MessageManager.fetch` | method | function | $fetchMessage, $messages | Overload by ID via fetchMessage; paginated query overload via messages. |
| `@fluxerjs/core#MessageManager.resolve` | method | equivalent | $fetchMessage | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#MessagePayload` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessagePayload.addEmbed` | method | equivalent | $embeds, $addEmbed, $jsonMerge, $reply | Validated embed list composed into the send payload. |
| `@fluxerjs/core#MessagePayload.data` | property | equivalent | $object, $jsonMerge, $reply | Declarative payload validated on send instead of a mutable instance. |
| `@fluxerjs/core#MessagePayload.setAllowedMentions` | method | equivalent | $object, $jsonMerge, $reply | Typed allowedMentions payload; relaxing mentions requires authorization. |
| `@fluxerjs/core#MessagePayload.setAttachments` | method | equivalent | $sendAttachments | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/core#MessagePayload.setContent` | method | equivalent | $object, $reply, $sendMessage | Object with content sent via $reply/$sendMessage; respects limits and validation. |
| `@fluxerjs/core#MessagePayload.setEmbeds` | method | equivalent | $embeds, $addEmbed, $jsonMerge, $reply | Validated embed list composed into the send payload. |
| `@fluxerjs/core#MessagePayload.setFlags` | method | equivalent | $messageOptions | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/core#MessagePayload.setReply` | method | equivalent | $reply | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/core#MessagePayload.setTTS` | method | equivalent | $messageOptions | Declarative payload covers the field when sending, without a mutable SDK instance. |
| `@fluxerjs/core#MessagePayload.static:create` | method | excluded | internal | An SDK instance factory; compose a declarative payload instead of constructing an SDK object. |
| `@fluxerjs/core#MessagePayload.toJSON` | method | equivalent | $object, $jsonMerge, $reply | Declarative payload validated on send instead of a mutable instance. |
| `@fluxerjs/core#MessageReaction` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessageReaction._data` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#MessageReaction.channel` | accessor | equivalent | $reactionInfo, $channel | Resolves channelID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#MessageReaction.channelId` | property | equivalent | $reactionInfo | The $reactionInfo reader exposes channelID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#MessageReaction.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#MessageReaction.count` | property | equivalent | $reactionInfo | The $reactionInfo reader exposes count through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.emoji` | property | equivalent | $reactionInfo | The $reactionInfo reader exposes emoji through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.emojiIdentifier` | accessor | equivalent | $reactionInfo | The $reactionInfo reader exposes emojiIdentifier through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.fetchMessage` | method | equivalent | $fetchMessage | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#MessageReaction.guild` | accessor | equivalent | $reactionInfo, $guild | Resolves guildID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#MessageReaction.guildId` | property | equivalent | $reactionInfo | The $reactionInfo reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.me` | property | equivalent | $reactionInfo | The $reactionInfo reader exposes me through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.message` | accessor | equivalent | $reactionInfo, $fetchMessage | Resolves messageID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#MessageReaction.messageId` | property | equivalent | $reactionInfo | The $reactionInfo reader exposes messageID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#MessageReaction.static:fromMessage` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#MessageReactionManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessageReactionManager._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#MessageReactionManager.[Symbol.iterator]` | method | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#MessageReactionManager.cache` | accessor | equivalent | $fetchMessage | The reactions property returns normalized aggregates as JSON without exposing the mutable cache. |
| `@fluxerjs/core#MessageReactionManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#MessageReactionManager.size` | accessor | equivalent | $fetchMessage, $jsonDecode, $arrayLength | Decodes JSON from the reactions property and counts the aggregate entries without accessing the native cache. |
| `@fluxerjs/core#MessageSticker` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#MessageSticker.animated` | property | equivalent | $fetchMessage | The stickers property includes animated for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#MessageSticker.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#MessageSticker.createdAt` | accessor | equivalent | $fetchMessage | The stickers property includes createdAt for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.createdTimestamp` | accessor | equivalent | $fetchMessage | The stickers property includes createdTimestamp for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.description` | property | equivalent | $fetchMessage | The stickers property includes description for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.id` | property | equivalent | $fetchMessage | The stickers property includes id for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.name` | property | equivalent | $fetchMessage | The stickers property includes name for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.tags` | property | equivalent | $fetchMessage | The stickers property includes tags for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#MessageSticker.url` | accessor | equivalent | $fetchMessage | The stickers property includes url for each sticker on the message in normalized JSON. |
| `@fluxerjs/core#PartialGuildMember` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#PartialGuildMember.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#PartialGuildMember.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#PartialGuildMember.fetch` | method | equivalent | $member | Access the corresponding authorized resource through a builtin; resolve/fetch uses a normalized lookup rather than an SDK instance. |
| `@fluxerjs/core#PartialGuildMember.guild` | property | equivalent | $member, $guild | Resolves guildID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#PartialGuildMember.guildId` | property | equivalent | $member | The $member reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialGuildMember.id` | property | equivalent | $member | The $member reader exposes id through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialGuildMember.partial` | property | equivalent | $member | The $member reader exposes partial through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialGuildMember.user` | property | equivalent | $member, $user | Resolves id through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#PartialMessage` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#PartialMessage.author` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes author through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialMessage.authorId` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes authorID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialMessage.channel` | accessor | equivalent | $fetchMessage, $channel | Resolves channelID through the normalized reader and looks up the entity in the current context; without exposing SDK instances. |
| `@fluxerjs/core#PartialMessage.channelId` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#PartialMessage.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#PartialMessage.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#PartialMessage.content` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes content through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialMessage.createdAt` | property | equivalent | $fetchMessage, $date | Formats the retrieved message's createdTimestamp as an ISO date-time. |
| `@fluxerjs/core#PartialMessage.fetch` | method | function | $fetchMessage | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#PartialMessage.guildId` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialMessage.id` | property | equivalent | $fetchMessage, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#PartialMessage.partial` | property | equivalent | $fetchMessage | The $fetchMessage reader exposes partial through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#PartialMessage.resolveChannel` | method | equivalent | $fetchMessage, $prop, $channel | The message's channelID resolves via $channel. |
| `@fluxerjs/core#PermissionOverwrite` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#PermissionOverwrite._allow` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#PermissionOverwrite._deny` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#PermissionOverwrite.allow` | accessor | equivalent | $channel | $channel[channel;permissionOverwrites] lists id, type, and the allow/deny bitfields as strings, without exposing SDK object identity. |
| `@fluxerjs/core#PermissionOverwrite.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#PermissionOverwrite.deny` | accessor | equivalent | $channel | $channel[channel;permissionOverwrites] lists id, type, and the allow/deny bitfields as strings, without exposing SDK object identity. |
| `@fluxerjs/core#PermissionOverwrite.id` | property | equivalent | $channel | $channel[channel;permissionOverwrites] lists id, type, and the allow/deny bitfields as strings, without exposing SDK object identity. |
| `@fluxerjs/core#PermissionOverwrite.toJSON` | method | equivalent | $channel | $channel[channel;permissionOverwrites] lists id, type, and the allow/deny bitfields as strings, without exposing SDK object identity. |
| `@fluxerjs/core#PermissionOverwrite.type` | property | equivalent | $channel | $channel[channel;permissionOverwrites] lists id, type, and the allow/deny bitfields as strings, without exposing SDK object identity. |
| `@fluxerjs/core#PermissionOverwriteManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#PermissionOverwriteManager._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#PermissionOverwriteManager.[Symbol.iterator]` | method | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#PermissionOverwriteManager.cache` | accessor | equivalent | $channel | $channel[channel;permissionOverwrites] lists normalized permission overwrites; composing it with JSON operations yields the count and data without exposing SDK instances. |
| `@fluxerjs/core#PermissionOverwriteManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#PermissionOverwriteManager.delete` | method | function | $deleteChannelOverwrite | Removes a local overwrite with ManageRoles for author and bot, target hierarchy and an optional reason. |
| `@fluxerjs/core#PermissionOverwriteManager.edit` | method | equivalent | $channelPerms | Declaratively edits the existing permission overwrite through the authorized resource, subject to author/bot permissions and hierarchy. |
| `@fluxerjs/core#PermissionOverwriteManager.size` | accessor | equivalent | $channel | $channel[channel;permissionOverwrites] lists normalized permission overwrites; composing it with JSON operations yields the count and data without exposing SDK instances. |
| `@fluxerjs/core#PermissionOverwriteManager.toJSON` | method | equivalent | $channel | $channel[channel;permissionOverwrites] lists normalized permission overwrites; composing it with JSON operations yields the count and data without exposing SDK instances. |
| `@fluxerjs/core#Role` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Role._clone` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Role._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Role._permissions` | property | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#Role.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Role.color` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Role.createdAt` | accessor | equivalent | $role | The $role reader exposes createdAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Role.createdTimestamp` | accessor | equivalent | $role | The $role reader exposes createdTimestamp through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Role.delete` | method | function | $deleteRole | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Role.edit` | method | function | $editRole | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Role.guildId` | property | equivalent | $role | The $role reader exposes guildID through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Role.has` | method | equivalent | $roleHasPermission | Checks the role's permission in the current guild, including Administrator. |
| `@fluxerjs/core#Role.hoist` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.hoistPosition` | property | equivalent | $role, $prop | RoleInfo.hoistPosition preserves the normalized hoist position. |
| `@fluxerjs/core#Role.icon` | property | equivalent | $role | $role exposes icon in the normalized object and through property lookup; null is returned as an empty value. |
| `@fluxerjs/core#Role.id` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.mentionable` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.name` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.permissions` | accessor | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.position` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Role.toString` | method | equivalent | $mention | Formats the mention using the numeric ID. |
| `@fluxerjs/core#Role.unicodeEmoji` | property | equivalent | $role, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#TextChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#TextChannel.applyEditPatch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#TextChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#TextChannel.contentWarningLevel` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#TextChannel.contentWarningText` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#TextChannel.defaultAutoArchiveDuration` | property | equivalent | $channel | $channel exposes defaultAutoArchiveDuration in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#TextChannel.defaultThreadRateLimitPerUser` | property | equivalent | $channel | $channel exposes defaultThreadRateLimitPerUser in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#TextChannel.editThreadDefaults` | method | function | $editThreadDefaults | Edits the default archive duration and slowmode with full validation and ManageChannels for both the author and the bot. |
| `@fluxerjs/core#TextChannel.lastMessageId` | property | equivalent | $channel | $channel exposes lastMessageId in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#TextChannel.nsfw` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#TextChannel.nsfwOverride` | property | equivalent | $channel | $channel exposes nsfwOverride in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#TextChannel.rateLimitPerUser` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#TextChannel.setSlowmode` | method | function | $slowmode | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#TextChannel.threads` | accessor | equivalent | $searchThreads, $archivedThreads, $createThread | Normalized lookup, archived-thread pagination and creation operations replace the manager; joined lists private archived threads the bot has already joined. |
| `@fluxerjs/core#TextChannel.topic` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ThreadChannel._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#ThreadChannel.appliedTags` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.archived` | property | equivalent | $searchThreads, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadChannel.archiveTimestamp` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.autoArchiveDuration` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ThreadChannel.edit` | method | function | $editThread | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadChannel.editSelf` | method | function | $editThreadSelf | Edits only the bot's membership, validating flags and muteConfig and requiring ViewChannel for both the author and the bot. |
| `@fluxerjs/core#ThreadChannel.flags` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.invitable` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.join` | method | function | $joinThread | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadChannel.lastMessageId` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.leave` | method | function | $leaveThread | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadChannel.locked` | property | equivalent | $searchThreads, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadChannel.member` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.memberCount` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.members` | property | equivalent | $threadMembers, $threadMember | Paginated listing and lookup of normalized memberships replace the thread member manager and cache. |
| `@fluxerjs/core#ThreadChannel.messageCount` | property | equivalent | $searchThreads, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadChannel.ownerId` | property | equivalent | $searchThreads, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadChannel.parentId` | property | equivalent | $searchThreads, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadChannel.rateLimitPerUser` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadChannel.setArchived` | method | function | $archiveThread | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadChannel.setLocked` | method | function | $editThread | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadChannel.totalMessageSent` | property | equivalent | $threadInfo | $threadInfo[property;thread] looks up the thread in the current server; arrays and objects are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#ThreadManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ThreadManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ThreadManager.create` | method | function | $createThread | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadManager.createPost` | method | function | $forumPost | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadManager.editDefaults` | method | function | $editThreadDefaults | Configures thread defaults through the current parent channel, validating the options and requiring ManageChannels for both the author and the bot. |
| `@fluxerjs/core#ThreadManager.fetchArchived` | method | function | $archivedThreads | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadManager.fetchJoinedPrivateArchived` | method | function | $archivedThreads | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadManager.search` | method | function | $searchThreads | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadMember` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ThreadMember.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ThreadMember.flags` | property | equivalent | $threadMember, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadMember.id` | property | equivalent | $threadMember, $prop | The thread ID is threadID on the normalized member; $prop selects that field without an SDK entity. |
| `@fluxerjs/core#ThreadMember.joinedAt` | property | equivalent | $threadMember, $prop, $date | Derive the date from ThreadMemberDetails.joinedTimestamp. |
| `@fluxerjs/core#ThreadMember.muted` | property | equivalent | $threadMember, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadMember.muteEndTime` | property | equivalent | $threadMember, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadMember.muteWindow` | property | equivalent | $threadMember, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadMember.userId` | property | equivalent | $threadMember, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#ThreadMemberManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#ThreadMemberManager.add` | method | function | $addThreadMember | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadMemberManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#ThreadMemberManager.fetch` | method | function | $threadMembers | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadMemberManager.fetchOne` | method | function | $threadMember | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#ThreadMemberManager.remove` | method | function | $removeThreadMember | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#User` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#User._patch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#User.avatar` | property | equivalent | $user | $user exposes avatar in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.avatarColor` | property | equivalent | $user | $user exposes avatarColor in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.avatarURL` | method | function | $avatar | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#User.banner` | property | equivalent | $user | $user exposes banner in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.bannerURL` | method | function | $userBanner | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#User.bot` | property | equivalent | $user, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#User.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#User.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#User.createdAt` | accessor | equivalent | $user, $prop, $date | Derive the date from UserInfo.createdTimestamp. |
| `@fluxerjs/core#User.createDM` | method | function | $createDM | Opens a DM with a user by ID and returns the normalized channel without sending a message. |
| `@fluxerjs/core#User.createdTimestamp` | accessor | equivalent | $user, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#User.discriminator` | property | equivalent | $user | $user exposes discriminator in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.displayAvatarURL` | method | function | $avatar | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#User.fetch` | method | equivalent | $user | $user looks up a user by ID and returns the normalized object; the authorized resource replaces direct access to the SDK instance. |
| `@fluxerjs/core#User.flags` | property | equivalent | $user | $user exposes flags in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.globalName` | property | equivalent | $user | $user exposes globalName in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.id` | property | equivalent | $user, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#User.partial` | property | equivalent | $user | $user exposes partial in the normalized object and through property lookup; missing values are returned as empty values. |
| `@fluxerjs/core#User.send` | method | function | $dm | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#User.system` | property | equivalent | $user | $user exposes system in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#User.toString` | method | equivalent | $mention | Formats the mention using the numeric ID. |
| `@fluxerjs/core#User.username` | property | equivalent | $user, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#UserManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#UserManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#UserManager.fetch` | method | function | $user | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#UserManager.fetchWithProfile` | method | function | $userProfile | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#UserManager.resolve` | method | equivalent | $user | Resolve a user by ID through a normalized lookup. |
| `@fluxerjs/core#UserManager.sweep` | method | excluded | internal | User cache maintenance is an internal SDK responsibility, with no public entity semantics for scripts. |
| `@fluxerjs/core#VoiceChannel` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#VoiceChannel.applyEditPatch` | method | excluded | internal | An internal helper, backing state, or session patch; use the authorized public operation. |
| `@fluxerjs/core#VoiceChannel.bitrate` | property | equivalent | $channel | $channel exposes bitrate in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#VoiceChannel.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#VoiceChannel.contentWarningLevel` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#VoiceChannel.contentWarningText` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#VoiceChannel.guildId` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#VoiceChannel.lastMessageId` | property | equivalent | $channel | $channel exposes lastMessageId in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#VoiceChannel.nsfw` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#VoiceChannel.nsfwOverride` | property | equivalent | $channel | $channel exposes nsfwOverride in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#VoiceChannel.rateLimitPerUser` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#VoiceChannel.rtcP2p` | property | equivalent | $channel | $channel exposes rtcP2p in the normalized object and through property lookup; null is returned as an empty value. |
| `@fluxerjs/core#VoiceChannel.rtcRegion` | property | equivalent | $channel | $channel exposes rtcRegion in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#VoiceChannel.setSlowmode` | method | function | $slowmode | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#VoiceChannel.topic` | property | equivalent | $channel, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#VoiceChannel.userLimit` | property | equivalent | $channel | $channel exposes userLimit in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#VoiceChannel.voiceConnectionLimit` | property | equivalent | $channel | $channel exposes voiceConnectionLimit in the normalized object and through property lookup; objects and arrays are returned as JSON, and null is returned as an empty value. |
| `@fluxerjs/core#Webhook` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/core#Webhook.avatar` | property | equivalent | $webhookInfo | The $webhookInfo reader exposes avatar through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Webhook.avatarURL` | method | equivalent | $webhookInfo | The $webhookInfo reader exposes avatarURL through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Webhook.channelId` | property | equivalent | $webhooks, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Webhook.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/core#Webhook.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/core#Webhook.createdAt` | accessor | equivalent | $webhookInfo | The $webhookInfo reader exposes createdAt through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Webhook.createdTimestamp` | accessor | equivalent | $webhookInfo | The $webhookInfo reader exposes createdTimestamp through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Webhook.delete` | method | function | $deleteWebhook | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Webhook.edit` | method | function | $editWebhook | Operation through a builtin and a shared resource/service; see the argument contract in the reference. |
| `@fluxerjs/core#Webhook.guildId` | property | equivalent | $webhooks, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Webhook.id` | property | equivalent | $webhooks, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Webhook.name` | property | equivalent | $webhooks, $prop | Value normalized by the entity's resource; $prop selects the field (IDs use the ID suffix). |
| `@fluxerjs/core#Webhook.send` | method | excluded | credentials | The sendWebhook builtin requires a webhook token; this path with a secret in the script does not count as a safe operation. Sending without a secret requires a native facade. |
| `@fluxerjs/core#Webhook.static:fetch` | method | equivalent | $webhookInfo | Looks up the webhook explicitly by ID; requires ManageWebhooks for both the author and the bot and does not expose the token. |
| `@fluxerjs/core#Webhook.static:fromToken` | method | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/core#Webhook.token` | property | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/core#Webhook.type` | property | equivalent | $webhookInfo | The $webhookInfo reader exposes type through the normalized contract; new objects and arrays are JSON, missing values are empty. |
| `@fluxerjs/core#Webhook.user` | property | equivalent | $webhookInfo | The $webhookInfo reader exposes user through the normalized contract; new objects and arrays are JSON, missing values are empty. |

## events

| ID | Type | Status | Functions / exclusion | Justification |
|---|---|---|---|---|
| `@fluxerjs/core#ClientEvents` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/core#ClientEvents:channelCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:channelDelete` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:channelMemberCountsUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:channelPinsUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:channelRecipientAdd` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:channelRecipientRemove` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:channelUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:debug` | event | excluded | internal | Internal SDK/gateway diagnostic log with no stable contract; it may contain session IDs and resume URLs. Only available through native bot.on/contextEvent. |
| `@fluxerjs/core#ClientEvents:entranceSoundPlay` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:error` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:forumUnreads` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildAuditLogEntryCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildAvailable` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildBanAdd` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildBanRemove` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildCountsUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildDelete` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildEmojisUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildHealthUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildMemberAdd` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildMemberRemove` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildMembersChunk` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildMemberUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildRoleCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildRoleDelete` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildRoleUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildStickersUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildUnavailable` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:guildUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:inviteCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:inviteDelete` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageDelete` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageDeleteBulk` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageReactionAdd` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageReactionAddMany` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageReactionRemove` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageReactionRemoveAll` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageReactionRemoveEmoji` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:messageUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:operatorPassUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:presenceUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:presenceUpdateBulk` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:ready` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:resumed` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:shardDisconnect` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:shardError` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:shardingRequired` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:shardReady` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:shardReconnecting` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:shardResumed` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:stageAudienceListUpdate` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:stageCountsUpdate` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:stageInstanceCreate` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:stageInstanceDelete` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:stageInstanceUpdate` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:stageVoiceStatesSync` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:threadCreate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:threadDelete` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:threadListSync` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:threadMemberListUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:threadMembersUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:threadMemberUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:threadUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:typingStart` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:userConnectionsUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:userUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:voiceJoinQueued` | event | function | $eventData | Stage event with public fields and item limits. |
| `@fluxerjs/core#ClientEvents:voiceServerUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:voiceSignal` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:voiceStateAck` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:voiceStatesSync` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:voiceStateUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/core#ClientEvents:webauthnCredentialsUpdate` | event | excluded | credentials | The event contains WebAuthn authentication material and must not be forwarded to scripts. |
| `@fluxerjs/core#ClientEvents:webhooksUpdate` | event | function | $eventName, $eventData | scriptEvent adapts this event with a normalized, bounded and redacted payload; $eventData and the $event* selectors read its context. |
| `@fluxerjs/voice#VoiceManagerEvents:connectionMigrate` | event | function | $eventName, $eventChannelID | The voice driver forwards queue and migration events without credentials or connection objects. |
| `@fluxerjs/voice#VoiceManagerEvents:stageJoinQueued` | event | function | $eventName, $eventChannelID | The voice driver forwards queue and migration events without credentials or connection objects. |

## voice

| ID | Type | Status | Functions / exclusion | Justification |
|---|---|---|---|---|
| `@fluxerjs/core#Channel.isStage` | method | equivalent | $channel | Channel type 13 identifies a stage. |
| `@fluxerjs/core#Channel.isVoiceBased` | method | equivalent | $channel | Types 2 and 13 identify voice and stage channels. |
| `@fluxerjs/core#Guild.maxStageVideoChannelUsers` | property | function | $guild | Public maxStageVideoChannelUsers field. |
| `@fluxerjs/core#Guild.stageInstances` | property | function | $stages | Cached stages visible to both actors. |
| `@fluxerjs/core#StageChannel` | class | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/core#StageChannel._patchCounts` | method | excluded | internal | Internal client reference or private cache update. |
| `@fluxerjs/core#StageChannel.counts` | property | function | $channel | Counts in stageCounts. |
| `@fluxerjs/core#StageChannel.createStageInstance` | method | function | $stageStart | Authorized creation with optional notification. |
| `@fluxerjs/core#StageChannel.fetchStageInstance` | method | function | $stageInfo | Authorized lookup of a live stage. |
| `@fluxerjs/core#StageChannel.inviteToSpeak` | method | function | $stageSpeaker | Switch between speaker and audience with permission checks. |
| `@fluxerjs/core#StageChannel.isLive` | accessor | function | $channel | Live status in stageLive. |
| `@fluxerjs/core#StageChannel.moveToAudience` | method | function | $stageSpeaker | Switch between speaker and audience with permission checks. |
| `@fluxerjs/core#StageChannel.setRequestToSpeak` | method | function | $stageRequest | Request to speak on stage. |
| `@fluxerjs/core#StageChannel.setSuppressed` | method | function | $stageSpeaker | Switch between speaker and audience with permission checks. |
| `@fluxerjs/core#StageChannel.stageInstance` | accessor | equivalent | $stages | Select the cached stage by channelID. |
| `@fluxerjs/core#StageCounts` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/core#StageCountsUpdatePayload` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/core#StageInstance` | class | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/core#StageInstance._patch` | method | excluded | internal | Internal client reference or private cache update. |
| `@fluxerjs/core#StageInstance.channel` | accessor | equivalent | $stageInfo, $channel | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.channelId` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.client` | property | excluded | internal | Internal client reference or private cache update. |
| `@fluxerjs/core#StageInstance.constructor` | constructor | excluded | lifecycle | Construction managed by the SDK. |
| `@fluxerjs/core#StageInstance.createdAt` | accessor | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.createdTimestamp` | accessor | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.delete` | method | function | $stageEnd | End the stage with optional disconnection. |
| `@fluxerjs/core#StageInstance.discoverableDisabled` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.edit` | method | function | $stageTopic | Edit the live stage topic. |
| `@fluxerjs/core#StageInstance.guild` | accessor | equivalent | $stageInfo, $guild | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.guildId` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.guildScheduledEventId` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.id` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.privacyLevel` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.setTopic` | method | function | $stageTopic | Edit the live stage topic. |
| `@fluxerjs/core#StageInstance.toJSON` | method | equivalent | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstance.topic` | property | function | $stageInfo | Normalized public data with IDs, topic, privacy and timestamps. |
| `@fluxerjs/core#StageInstanceCreateOptions` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/core#StageInstanceDeleteOptions` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/core#StageInstanceEditOptions` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#APIStageCount` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#APIStageInstance` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GatewayStageAudienceListItem` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GatewayStageAudienceListUpdateDispatchData` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GatewayStageCountsUpdateDispatchData` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GatewayStageInstanceDispatchData` | type | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GatewayStageVoiceStatesSyncDispatchData` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GatewayVoiceJoinQueuedDispatchData` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#GuildStageVoiceChannelCreateRequest` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#RESTPatchCurrentUserVoiceStateBody` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#RESTPatchStageInstanceBody` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#RESTPatchUserVoiceStateBody` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#RESTPostStageInstanceBody` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/types#StageInstancePrivacyLevel` | enum | function | $sdkConstant | Public stage privacy enum. |
| `@fluxerjs/types#stageVoiceRole` | function | function | $stageRole | Role based on suppression and request to speak. |
| `@fluxerjs/types#StageVoiceRole` | type | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/voice#buildLiveKitUrlForRtcSdk` | function | excluded | internal | Internal LiveKit endpoint construction belongs to the native voice adapter. |
| `@fluxerjs/voice#defaultVoiceScheme` | function | excluded | internal | The native infrastructure selects the voice scheme; no script operation is available. |
| `@fluxerjs/voice#getVoiceManager` | function | equivalent | $voiceJoin, $voiceStatus | The adapter obtains the manager on demand; scripts operate only on the current server's connection. |
| `@fluxerjs/voice#isLiveKitEndpoint` | function | excluded | internal | Internal LiveKit routing predicate belongs to the native voice adapter. |
| `@fluxerjs/voice#joinVoiceChannel` | function | function | $voiceJoin | Connects through NativeVoice, validating the server and requiring Connect for the author and Connect/Speak for the bot. |
| `@fluxerjs/voice#LiveKitAudioFrame` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#LiveKitReceiveSubscription` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#LiveKitRtcConnection` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/voice#LiveKitRtcConnection.channel` | property | equivalent | $botVoiceChannel | Returns only the channel ID of the bot's connection in the current guild. |
| `@fluxerjs/voice#LiveKitRtcConnection.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/voice#LiveKitRtcConnection.connect` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/voice#LiveKitRtcConnection.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/voice#LiveKitRtcConnection.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/voice#LiveKitRtcConnection.disconnect` | method | function | $voiceLeave | Disconnects only the current server's connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#LiveKitRtcConnection.getVolume` | method | function | $voiceVolume | Reads or sets an integer volume between 0 and 200; requires being in the bot's channel or MoveMembers. |
| `@fluxerjs/voice#LiveKitRtcConnection.guildId` | property | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#LiveKitRtcConnection.isConnected` | method | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#LiveKitRtcConnection.isSameServer` | method | excluded | credentials | Comparing endpoints and authenticated tokens is internal to the transport; scripts neither receive nor supply these secrets. |
| `@fluxerjs/voice#LiveKitRtcConnection.play` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#LiveKitRtcConnection.playing` | accessor | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#LiveKitRtcConnection.playingVideo` | accessor | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#LiveKitRtcConnection.playOpus` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#LiveKitRtcConnection.playVideo` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#LiveKitRtcConnection.setVolume` | method | function | $voiceVolume | Reads or sets an integer volume between 0 and 200; requires being in the bot's channel or MoveMembers. |
| `@fluxerjs/voice#LiveKitRtcConnection.stop` | method | function | $voiceStop | Stops audio and video on the current connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#LiveKitRtcConnection.stopVideo` | method | function | $voiceStop | Stops audio and video on the current connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#LiveKitRtcConnection.subscribeParticipantAudio` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:audioFrame` | event | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:disconnect` | event | function | $eventName, $eventGuildID, $eventChannelID | Delivers voiceDisconnect through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:error` | event | function | $eventName, $eventGuildID, $eventChannelID, $eventErrorCode, $eventErrorMessage | Delivers voiceError through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. The error is limited to an allowed code and a fixed message. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:ready` | event | function | $eventName, $eventGuildID, $eventChannelID | Delivers voiceReady through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:requestVoiceStateSync` | event | excluded | internal | Internal gateway synchronization, not emitted by scripts. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:serverLeave` | event | function | $eventName, $eventGuildID, $eventChannelID | Delivers voiceServerLeave through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:speakerStart` | event | function | $eventName, $eventGuildID, $eventChannelID, $eventUserID | Delivers voiceSpeakerStart through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. The numeric identity is validated, and the rate is capped at 20 events per second per connection. |
| `@fluxerjs/voice#LiveKitRtcConnectionEvents:speakerStop` | event | function | $eventName, $eventGuildID, $eventChannelID, $eventUserID | Delivers voiceSpeakerStop through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. The numeric identity is validated, and the rate is capped at 20 events per second per connection. |
| `@fluxerjs/voice#parseParticipantUserId` | function | function | $voiceParticipantID | Extract the ID from direct or relayed participants. |
| `@fluxerjs/voice#resolveLiveKitToken` | function | excluded | credentials | The voice session token is an ephemeral credential and is not exposed to scripts. |
| `@fluxerjs/voice#VideoPlayOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#VoiceConnection` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/voice#VoiceConnection.channel` | property | equivalent | $botVoiceChannel | Returns only the channel ID of the bot's connection in the current guild. |
| `@fluxerjs/voice#VoiceConnection.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/voice#VoiceConnection.connect` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/voice#VoiceConnection.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/voice#VoiceConnection.destroy` | method | excluded | lifecycle | Lifecycle, event emission, and process coordination are controlled by native configuration, not by scripts. |
| `@fluxerjs/voice#VoiceConnection.disconnect` | method | function | $voiceLeave | Disconnects only the current server's connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#VoiceConnection.guildId` | property | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#VoiceConnection.play` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#VoiceConnection.playing` | accessor | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#VoiceConnection.playOpus` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#VoiceConnection.sessionId` | accessor | excluded | credentials | Credentials, secrets, and authenticated sessions are not exposed to scripts. |
| `@fluxerjs/voice#VoiceConnection.stop` | method | function | $voiceStop | Stops audio and video on the current connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#VoiceConnectionEvents` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#VoiceConnectionEvents:disconnect` | event | function | $eventName, $eventGuildID, $eventChannelID | Delivers voiceDisconnect through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. |
| `@fluxerjs/voice#VoiceConnectionEvents:error` | event | function | $eventName, $eventGuildID, $eventChannelID, $eventErrorCode, $eventErrorMessage | Delivers voiceError through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. The error is limited to an allowed code and a fixed message. |
| `@fluxerjs/voice#VoiceConnectionEvents:ready` | event | function | $eventName, $eventGuildID, $eventChannelID | Delivers voiceReady through a NativeVoice subscription with normalized IDs, without credentials or an SDK connection. |
| `@fluxerjs/voice#VoiceConnectionLike` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#VoiceJoinOptions` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/voice#VoiceManager` | class | excluded | data-only | Class identity is not a script operation; members are classified separately without constructing SDK instances. |
| `@fluxerjs/voice#VoiceManager.client` | property | excluded | raw-transport | A reference to the SDK client/transport is not a script value; use authorized resources. |
| `@fluxerjs/voice#VoiceManager.constructor` | constructor | excluded | internal | The native adapter creates and iterates SDK instances; scripts receive normalized values. |
| `@fluxerjs/voice#VoiceManager.getConnection` | method | equivalent | $voiceStatus | Exposes the normalized connection state for the current server without exposing an SDK connection or secrets. |
| `@fluxerjs/voice#VoiceManager.getSelfVoiceState` | method | equivalent | $voiceState | Bot voice state without session identifiers. |
| `@fluxerjs/voice#VoiceManager.getStageRole` | method | equivalent | $stageRole | Bot role in the current stage. |
| `@fluxerjs/voice#VoiceManager.getVoiceChannelId` | method | equivalent | $botVoiceChannel | Returns only the channel ID of the bot's connection in the current guild. |
| `@fluxerjs/voice#VoiceManager.join` | method | function | $voiceJoin | Connects through NativeVoice, validating the server and requiring Connect for the author and Connect/Speak for the bot. |
| `@fluxerjs/voice#VoiceManager.leave` | method | function | $voiceLeave | Disconnects only the current server's connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#VoiceManager.leaveChannel` | method | function | $voiceLeave | Disconnects only the current server's connection; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#VoiceManager.listParticipantsInChannel` | method | equivalent | $voiceMembers | Lists a normalized snapshot of the gateway tracker, limited to 100 states, without an authenticated session. |
| `@fluxerjs/voice#VoiceManager.setStageRequestToSpeak` | method | equivalent | $stageRequest | Request to speak on stage. |
| `@fluxerjs/voice#VoiceManager.setStageSpeaker` | method | equivalent | $stageSpeaker | Switch between speaker and audience with permission checks. |
| `@fluxerjs/voice#VoiceManager.subscribeChannelParticipants` | method | excluded | raw-transport | Media, streams and raw transport subscriptions remain exclusive to native mode. |
| `@fluxerjs/voice#VoiceManager.updateVoiceState` | method | function | $botVoiceState | Updates self_mute/self_deaf through VoiceManager; requires being in the same channel as the bot or having MoveMembers. |
| `@fluxerjs/voice#VoiceManager.voiceStates` | property | equivalent | $voiceStates, $voiceState, $voiceChannelOf | Retrieves a normalized snapshot of the current server, with lists limited to 100 states and no authenticated session. |
| `@fluxerjs/voice#VoiceManagerEvents` | interface | excluded | data-only | Type declaration or class identity. Operations are classified separately. |
| `@fluxerjs/voice#VoiceManagerOptions` | interface | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
| `@fluxerjs/voice#VoiceStateMap` | type | excluded | data-only | The type contract is erased in JavaScript; operations and events have their own entries. |
