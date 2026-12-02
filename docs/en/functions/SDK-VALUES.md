# SDK values in function mode

Value helpers do not fetch resources or change the client. They work in DMs
and events without a message and do not require server permissions. When you
inspect an error with `$sdkError`, the original operation's authorization
rules still apply.

## URLs and instances

```text
$cdnURL[media]
$cdnURL[displayAvatar;123456789012345678]
$cdnURL[guildSplash;123456789012345678;hash]
$cdnURL[memberAvatar;123456789012345678;987654321098765432;hash;512;webp]
$inviteURL[MeuConvite]
$instanceValue[discoveryURL;https://fluxer.exemplo/api/v1]
```

`$cdnURL` uses the instance's `media` and `static_cdn`; `cdn.mediaBase`
overrides only `media`. `$inviteURL` uses the instance's `invite` or the
supplied HTTP(S) base URL, without credentials, a query, or a fragment. For a
missing resource, pass an empty hash. The result is `null`, except for
`displayAvatar`, which uses the default avatar. Write long IDs as decimal text.
The SDK automatically adjusts the requested size for each resource type.
`$instanceValue[parse;...]` and `$instanceValue[resolve;...]` return data
without performing network discovery.

## Constants and flags

```text
$sdkConstant[ChannelType;GuildText]
$sdkConstant[ErrorCodes;InvalidInvite]
$flags[permissions;has;Administrator;SendMessages]
$flags[bits;resolve;$jsonDecode[\["9007199254740993", "2"\]]]
```

`$sdkConstant` accepts only names in the SDK list exposed by the built-in
and reads only own keys. Hosted CDN constants remain distinct from the
context's base URLs. Bitfields accept exact names, decimal masks, and lists
of either or both. In JSON lists, use strings for masks above (2^{53}-1):
rounded numbers are rejected. Numeric mask results are always returned as
decimal text, even inside objects.

## Local collections

Use an array of up to 1000 `[chave, valor]` pairs in insertion order. Keys
must be strings or safe integers, without duplicates. For operations such as
map, filter, and sort, use the array combinators: in callbacks, `$loopValue`
contains the whole pair. For collections with a capacity limit,
`$sdkCollection[set;...]` returns the updated pairs in `entries` and the
evicted pair in `evicted` (or `null`). The input is not mutated.

```text
$let[pares;$array[$array[a;1];$array[b;2]]]
$sdkCollection[set;$get[pares];c;$jsonDecode[3];2]
$jsonGet[$arrayFind[$get[pares];$arrayGet[$loopValue;0]==b];1]
```

## Errors

`$sdkError[info;operation]` evaluates the expression once and serializes only
recognized SDK error types: the error type, any known code, and allowed REST
metadata (status, method, whether a retry is possible, and rate limit data).
If no error occurs, `info` and `text` return `null`. `isFluxer` is true only for
an actual `FluxerError`. The message, stack, URL, body, and cause are not
exposed. Guards, limits, cancellations, and partial failures propagate.
