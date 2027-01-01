# Function reference

Function mode is optional and is imported from `yuzuha/functions`.
This reference is generated from the executable registry and covers **513 functions**. Run `npm run docs:generate` to update it.

Aliases do not count as additional functions. See the [language guide](LANGUAGE.md) for indexes and semantics.

## cache

| Function | Description | Aliases |
|---|---|---|
| `$cacheStats` | Returns local cache statistics, limits, and cascade configuration; bot owners only. |  |
| `$cascadeCache[channel\|guild;id]` | Clears dependencies of the ID in the local cache without deleting entities on Fluxer; bot owners only. |  |
| `$evictCachedChannel[channel]` | Removes only the specified channel from the local cache and returns whether it existed; bot owners only. |  |
| `$sweepCache[messages\|members\|users\|channels\|guilds;scope?;ageMs?]` | Clears local cache and returns the number of removed items; bot owners only. Optional scope: channel for messages or server for members. Age applies only to messages. |  |

## canvas

| Function | Description | Aliases |
|---|---|---|
| `$canvasAvatar[id;source;x;y;size;options?]` | Draws a square image with circular clipping and an optional border. |  |
| `$canvasBadges[id;items;x;y;maxWidth;options?]` | Composes measured badges and reserves space for the +N counter. |  |
| `$canvasCircle[id;x;y;radius;options?]` | Draws a circle by center and radius. |  |
| `$canvasCreate[id;width;height;options?]` | Creates a composition canvas private to the current execution. |  |
| `$canvasDispose[id]` | Disposes the execution's canvas to free its slot and reuse the ID. |  |
| `$canvasFont[id;family;source;options?]` | Registers a TTF/OTF font in the scene without exposing its bytes to variables. |  |
| `$canvasImage[id;source;x;y;width;height;options?]` | Draws a configured local image, bytes, or a URL allowed by the HTTP service. |  |
| `$canvasLine[id;x1;y1;x2;y2;options?]` | Draws a line with optional width and cap style. |  |
| `$canvasProgress[id;x;y;width;height;value;max;options?]` | Draws progress clamped between zero and the given maximum. |  |
| `$canvasRect[id;x;y;width;height;options?]` | Draws a filled or stroked rectangle. |  |
| `$canvasSend[id;options?]` | Renders and sends an image without producing an additional automatic reply. |  |
| `$canvasText[id;text;x;y;options?]` | Draws text with fitting, wrapping, and grapheme-based overflow. |  |

## channels

| Function | Description | Aliases |
|---|---|---|
| `$addRecipient[user]` | Changes a recipient in the current group DM only; adding requires the owner, as does removing others. Does not change the bot. |  |
| `$announcementFollowerStats[channel]` | Looks up follower statistics for a visible announcement channel. |  |
| `$canSend[channel?;user?]` | Checks the bot's or author's effective ViewChannel and SendMessages in a channel of the current server. |  |
| `$channel[channel;property?]` | Shows a channel; with a property, shows only that property. |  |
| `$channelPerms[channel;target;allow?;deny?]` | Sets local permissions; comma-separated lists. |  |
| `$channelPermsOf[channel;user]` | User's effective permissions in the channel. |  |
| `$channelPostData[channel;threads]` | Looks up forum/media post data in a visible channel; threads is an array of up to 100 IDs. |  |
| `$channelRtcRegions[channel]` | Looks up the RTC regions of a visible channel in the current server. |  |
| `$channels` | Lists the current server's channels by position. |  |
| `$channelSlowmode[channel]` | Looks up the slow mode of a visible channel in the current server. |  |
| `$createChannel[name;type?;category?]` | Creates a channel and shows its data. |  |
| `$createForumTag[channel;name;moderated?]` | Add a tag and return the forum or media channel tags. |  |
| `$createLinkChannel[name;url;category?]` | Creates a link channel with author and bot authorization. |  |
| `$deleteChannel[channel]` | Deletes a channel. |  |
| `$deleteChannelOverwrite[channel;target;reason?]` | Removes a local overwrite with ManageRoles for both author and bot and target hierarchy. |  |
| `$deleteForumTag[channel;tag]` | Remove a tag and return the remaining channel tags. |  |
| `$editChannel[channel;name?;topic?;slowmode?]` | Edits a channel; empty keeps the current value. |  |
| `$editForumTag[channel;tag;name;moderated?]` | Edit a tag and return the channel tags. |  |
| `$editLinkChannel[channel;url;reason?]` | Changes the URL of a link channel in the current server. |  |
| `$fetchSlowmode[channel?]` | Looks up the up-to-date slow mode of the current server's channel. |  |
| `$followAnnouncement[announcement;destination]` | Follows an announcement channel into the destination; requires ManageWebhooks for both author and bot in both channels. |  |
| `$moveChannel[channel;position]` | Moves a channel to the given position, starting at 0. |  |
| `$pinPrivateChannel[pin]` | Pin (true) or unpin (false) the current private channel. Restricted to bot owners who participate in the conversation. |  |
| `$removeRecipient[user]` | Changes a recipient in the current group DM only; adding requires the owner, as does removing others. Does not change the bot. |  |
| `$rtcRegions[channel?]` | Lists the RTC regions of the current server's voice channel. |  |
| `$sendTyping[channel?]` | Sends a typing indicator in the current server; requires SendMessages for both author and bot. |  |
| `$setCategory[channel;category;reason?]` | Sets the channel's category; an empty category removes the link. |  |
| `$setChannelPositions[positions]` | Repositions 1 to 100 channels by id/position; validates all of them in the current server with ManageChannels for both author and bot. |  |
| `$setContentWarning[channel;level;text?;reason?]` | Sets a content warning: 0 inherits, 1 enables, empty removes the override. |  |
| `$setDefaultForumLayout[channel;layout]` | Sets the forum's default/list/grid layout; empty removes the override. Requires ManageChannels for both author and bot. |  |
| `$sharedPrivateChannelIDs` | List IDs of private channels shared with the bot. Restricted to bot owners in one-to-one DMs. |  |
| `$slowmode[seconds;channel?]` | Sets slow mode (0 to 21600s). |  |
| `$typing` | Sends a typing indicator in the current channel; requires SendMessages for both author and bot. |  |

## collectors

| Function | Description | Aliases |
|---|---|---|
| `$awaitMessage[seconds;user?;channel?]` | Waits for a message and returns its content, or empty on timeout. |  |
| `$awaitReaction[seconds;emoji?;message?]` | Waits for a reaction and returns the userID, or empty on timeout. |  |
| `$collectMessages[timeMs;max?;user?;contains?]` | Collects up to 20 messages in the current channel within up to 30000 ms; normalized data and declarative filters only. |  |
| `$collectReactions[message;timeMs;max?;user?;emojis?]` | Collects up to 20 reactions in the current channel within up to 30000 ms; optional emojis is an array of up to 10 strings. |  |
| `$confirm[seconds;text?]` | Asks for confirmation with ✅/❌ and returns a boolean. |  |

## context

| Function | Description | Aliases |
|---|---|---|
| `$arg[name]` | Converted declarative argument. |  |
| `$authorID` | Author ID. |  |
| `$authorName` | Author name. |  |
| `$botID` | Bot ID. |  |
| `$caseID` | ID of the last case created in this execution. |  |
| `$channelID` | Channel ID; empty if the event has no channel. |  |
| `$guildID` | Server ID; empty in DM. |  |
| `$help` | Help for registered commands. |  |
| `$mentioned[position]` | Mention by position, starting at 1; empty if absent. |  |
| `$message[position?]` | Arguments text, or argument by position starting at 0. |  |
| `$messageID` | Message ID. |  |
| `$messageSlice[start;end?]` | Slice of arguments, 0-based start index and exclusive end. |  |
| `$ping` | Gateway latency in ms. |  |
| `$username` | Author name. |  |

## embeds

| Function | Description | Aliases |
|---|---|---|
| `$addEmbed[list;embed]` | Returns a new embed list with the embed appended at the end, respecting the limit of 10. |  |
| `$addField[embed;name;value;inline?]` | Returns a copy of the embed with a field appended at the end. |  |
| `$author[name;url?;iconURL?]` | Embed author, with optional link and icon (HTTP/HTTPS). |  |
| `$color[#RRGGBB\|r,g,b\|name]` | Embed color: #RRGGBB, r,g,b tuple (0 to 255), or simple name (red, blue, green...). |  |
| `$description[text]` | Embed part. |  |
| `$editField[embed;index;name;value;inline?]` | Returns a copy of the embed with the field at the given index replaced. Without inline, keeps the previous value. |  |
| `$embed[part;part;...]` | Combines typed embed parts. Separate them with semicolons. |  |
| `$embedFromObject[object\|json]` | Builds an embed from an object or JSON string, using the same rules as $embed. Fluxer response fields are discarded. |  |
| `$embeds[embed;embed;...]` | Builds a list of up to 10 validated embeds, for $reply, $sendMessage, or $editMessage. |  |
| `$embedTimestamp[iso\|agora]` | Embed timestamp in ISO-8601 with timezone, or "agora" for the current time. |  |
| `$field[name;value;inline?]` | Embed field. Value can be empty when the field is inline. |  |
| `$fields[array]` | Embed fields from an array of {name, value, inline} objects or [name, value, inline?] arrays. |  |
| `$footer[text]` | Embed part. |  |
| `$footerIcon[iconURL]` | Embed footer icon (HTTP/HTTPS). Use after $footer. |  |
| `$image[url]` | Embed image or thumbnail (HTTP/HTTPS). |  |
| `$imageAlt[description]` | Alternative text for the embed image. |  |
| `$removeField[embed;index]` | Returns a copy of the embed without the field at the given index, starting at 0. |  |
| `$thumbnail[url]` | Embed image or thumbnail (HTTP/HTTPS). |  |
| `$thumbnailAlt[description]` | Alternative text for the embed thumbnail. |  |
| `$title[text]` | Embed part. |  |
| `$url[url]` | Clickable URL for the embed title (HTTP/HTTPS). |  |

## events

| Function | Description | Aliases |
|---|---|---|
| `$eventChannelID` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventContent` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventData[path?;default?]` | Reads the normalized, redacted event payload by dot-and-index path, e.g. "old.name"; without a path returns the entire object, and missing values return the default or null. |  |
| `$eventEmoji` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventErrorCode` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventErrorMessage` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventGuildID` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventMessageID` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventName` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventOldContent` | Queries the event field; requires an event context and preserves missing values as null. |  |
| `$eventUserID` | Queries the event field; requires an event context and preserves missing values as null. |  |

## expressions

| Function | Description | Aliases |
|---|---|---|
| `$cloneEmoji[sourceID]` | Clones an expression from another server into the current one; requires ManageExpressions. |  |
| `$cloneSticker[sourceID]` | Clones an expression from another server into the current one; requires ManageExpressions. |  |
| `$createEmoji[name;url]` | Requires author and bot ManageExpressions before downloading the image over HTTP, converting to base64, and creating the emoji in the server. |  |
| `$createEmojisBulk[emojis]` | Creates 1 to 50 emojis with name and base64 image; returns success and failed without hiding partial failures. |  |
| `$createSticker[name;imageBase64;description?;tags?;reason?]` | Creates a sticker with a base64 image; comma-separated tags. |  |
| `$createStickersBulk[stickers]` | Creates 1 to 50 base64 stickers, up to 10 MB; validates the entire batch, requires ManageExpressions, and preserves success/failed. |  |
| `$deleteEmoji[nameOrID]` | Deletes a server emoji. |  |
| `$deleteSticker[nameOrID;reason?]` | Deletes a server sticker. |  |
| `$editEmoji[nameOrID;newName;reason?]` | Renames a server emoji and returns its info. |  |
| `$editSticker[nameOrID;newName?;description?;reason?]` | Edits a sticker; empty name keeps the current one and empty description clears it. |  |
| `$emoji[nameOrID;property?]` | Finds a server emoji by ID, name, or mention. |  |
| `$emojis` | Lists emojis in the current server. |  |
| `$sticker[nameOrID;property?]` | Finds a server sticker by ID or name. |  |
| `$stickers` | Lists stickers in the current server. |  |

## flow

| Function | Description | Aliases |
|---|---|---|
| `$get[name]` | Retrieves a local variable preserving its type. |  |
| `$if[condition;then;else?]` | Evaluates only the chosen branch. |  |
| `$let[name;value]` | Sets a local variable without producing text. |  |
| `$stop` | Ends execution without an automatic reply. |  |
| `$throw[message]` | Emits an explicit error. |  |
| `$try[operation;fallback]` | Catches operation errors; guards, limits, and partial actions remain errors. |  |

## gateway

| Function | Description | Aliases |
|---|---|---|
| `$clusterInfo[id?]` | Returns the total and up to 100 runtimes with ID and status, or filters by ID; bot owners only. |  |
| `$fetchGatewayMembers[options?]` | Fetches members of the current server with ManageGuild for both author and bot; up to 100 by query/limit or userIDs, presences and timeoutMs up to 30000. |  |
| `$gatewayConstants` | Returns public constants for sharding, the resume window and close codes. |  |
| `$gatewaySessionFresh[updatedMs;ttlMs?;nowMs?]` | Compares only timestamps against the resume window; does not access credentials or the active session. |  |
| `$gatewayShouldReconnect[code]` | Classifies a close code; never reconnects the bot. |  |
| `$gatewayStatus` | Returns shard URL, count, status and latency; bot owners only. Empty if disconnected. |  |
| `$guildMatchesShard[server;shard;total]` | Checks whether the server belongs to the given shard, without accessing the gateway. |  |
| `$normalizeGatewayPayload[object]` | Normalizes the JSON envelope provided by the script itself; does not read or send gateway payloads. |  |
| `$recommendedShardCount[servers;serversPerShard?]` | Calculates the recommended shard total from the number of servers. |  |
| `$requestChannelCounts[channels]` | Requests counts for up to 20 visible channels of the current server, without waiting for the events. |  |
| `$requestForumUnreads[channel;threads]` | Requests unreads for up to 20 visible posts of the current forum; objects with threadID and optional ackMessageID. |  |
| `$requestGatewayMembers[options?]` | Requests members in the current server with ManageGuild for both author and bot; up to 100 by query/limit or userIDs, with optional presences. |  |
| `$requestGuildCounts` | Requests counts in the current server without waiting for the event; requires ManageGuild for both author and bot. |  |
| `$restDefaults` | Returns the SDK's default API, version, locale and user agent; sends no requests. |  |
| `$restRateLimits[operations]` | Simulates up to 20 setBucket/getBucket/setGlobalReset/getGlobalReset/getWaitTime/updateFromHeaders/prune/size operations; does not access the bot's limits. |  |
| `$shardIdForGuild[server?;shards?]` | Calculates a server's shard; uses the current server and the context total if omitted. |  |
| `$shardInfo` | Returns id, local ids, count and isLeader; empty without shard context. |  |
| `$subscribeThreads[enable;threads?]` | Enables or disables the current server's thread subscription; bot owners only, with ManageGuild for both author and bot, up to 20 IDs. |  |

## guards

| Function | Description | Aliases |
|---|---|---|
| `$cooldown[duration;error?]` | Cooldown per author/channel/server/command; error accepts {remaining}. |  |
| `$onlyBotPerms[permission;error?]` | Requires the bot to have the permission in the server. | `$requireBotPermission` |
| `$onlyIf[condition;error]` | Stops if the condition is false; accepts ==, !=, >, <, >=, and <=. | `$require` |
| `$onlyPerms[permission;error?]` | Requires the author to have the permission in the server. | `$requirePermission` |
| `$requireBotReady` | Stops execution if the bot is not ready yet. |  |
| `$requireGuild[error?]` | Requires execution in a server. | `$onlyGuild` |

## instance

| Function | Description | Aliases |
|---|---|---|
| `$applicationInfo` | Returns the authenticated application without clientSecret; bot owners only. |  |
| `$botReadiness` | Returns ready, readyAt, and uptimeMs; timestamps in milliseconds, absent before connecting. |  |
| `$discoveryCategories` | Lists discovery categories; bot owners only. |  |
| `$emojiMetadata[emoji]` | Returns emoji metadata by ID. |  |
| `$emojiSource[emoji]` | Queries the source server of an emoji; bot owners only. |  |
| `$experiments` | Queries experiments for the authenticated account; bot owners only. |  |
| `$gatewayInfo` | Returns gateway URL, shards, and session limits; bot owners only. |  |
| `$instanceBadges[options?]` | Lists instance badges with optional filters; bot owners only. |  |
| `$instanceInfo` | Returns discovery info for the configured instance; bot owners only. |  |
| `$oauthApplications` | Lists OAuth applications without clientSecret; bot owners only. |  |
| `$operatorPassRelease` | Read the latest public Operator Pass release or return an empty string. |  |
| `$operatorPassState[country?]` | Read the Operator Pass phase, currency, price in minor units and purchase limit. |  |
| `$operatorPassWall[limit?;offset?]` | List up to 100 operators on the public wall. Defaults to 25. |  |
| `$premiumPrices[country?;distribution?]` | Read currency, price IDs and monthly and yearly prices in minor units. |  |
| `$publicApplication[application]` | Read an application's public profile without credentials or redirect URLs. |  |
| `$reportFlow[target;surface?;locale?]` | Read reporting options for message, user or guild. Accepts in_app or dsa. Does not submit a report. |  |
| `$resolveEmoji[emoji]` | Resolves an emoji by text, ID, or mention in the current server (when available). |  |
| `$searchDiscoveryGuilds[options?]` | Searches discovery servers with optional JSON options; bot owners only. |  |
| `$stickerMetadata[sticker]` | Returns sticker metadata by ID. |  |
| `$stickerSource[sticker]` | Queries the source server of a sticker; bot owners only. |  |
| `$usernameTagAvailable[name;tag]` | Check username and tag availability. Bot owners only. |  |

## invites

| Function | Description | Aliases |
|---|---|---|
| `$channelInvites[channel?]` | List channel invites. The author and bot need ManageChannels. |  |
| `$createInvite[channel;maxUses?;duration?]` | Creates an invite; duration like 1h, 0 never expires. |  |
| `$deleteInvite[code]` | Deletes an invite by code or URL. |  |
| `$invite[code]` | Shows an invite by code or URL. |  |
| `$inviteInfo[property;code]` | Reads a public field of an invite in the current server; objects are JSON and null is empty. |  |
| `$invites` | Lists server invites; requires author and bot ManageGuild. |  |
| `$setVanity[code]` | Sets the vanity invite; empty removes it. Requires ManageGuild. |  |
| `$vanity` | Gets the code and uses of the server's vanity invite. |  |

## language

| Function | Description | Aliases |
|---|---|---|
| `$abs[value]` | Returns the absolute value. |  |
| `$array[value;...]` | Builds an array from the supplied values. |  |
| `$arrayChunk[array;size]` | Splits an array into groups of the specified size. |  |
| `$arrayConcat[array;...]` | Concatenates arrays without changing the originals. |  |
| `$arrayDifference[array;otherArray]` | Returns unique items from the first array that are absent from the second. The two arrays can have at most 1000 items combined. |  |
| `$arrayEvery[array;expression]` | Returns false at the first item for which the expression is false, or true if it is true for every item, including when the array is empty. Uses $loopValue/$loopIndex; at most 1000 items. |  |
| `$arrayFilter[array;expression]` | Returns the items for which the expression is true. Uses $loopValue/$loopIndex; at most 1000 items. |  |
| `$arrayFind[array;expression]` | Returns the first item for which the expression is true, or null if none match. Uses $loopValue/$loopIndex; at most 1000 items. |  |
| `$arrayFlat[array;depth?]` | Flattens arrays. The depth must be an integer from 0 to 64. |  |
| `$arrayGet[array;index;default?]` | Gets an item by index. Returns the default if the item is missing. |  |
| `$arrayIncludes[array;value]` | Checks whether the array contains the value. |  |
| `$arrayIndexOf[array;value]` | Returns the index of the first occurrence, or -1. |  |
| `$arrayIntersection[array;otherArray]` | Returns unique items from the first array that are present in the second. The two arrays can have at most 1000 items combined. |  |
| `$arrayJoin[array;separator]` | Converts items to text and joins them. |  |
| `$arrayLength[array]` | Returns the number of items in the array. |  |
| `$arrayMap[array;expression]` | Returns an array containing the expression's result for each item. Uses $loopValue/$loopIndex; at most 1000 items. |  |
| `$arrayPush[array;value;...]` | Returns a new array with the supplied values appended. |  |
| `$arrayReduce[array;initial;expression]` | Reduces up to 1000 items using $loopAccumulator, $loopValue, and $loopIndex. |  |
| `$arrayReverse[array]` | Returns a reversed copy of the array. |  |
| `$arraySlice[array;start;end?]` | Returns a slice of the array with an exclusive end index. |  |
| `$arraySome[array;expression]` | Returns true at the first item for which the expression is true, or false if none match. Uses $loopValue/$loopIndex; at most 1000 items. |  |
| `$arraySort[array;direction?]` | Sorts a copy of the array in asc or desc order. |  |
| `$arraySortBy[array;key;direction?]` | Sorts up to 1000 items by keys of the same type, either text or number, computed once per item. Both asc and desc preserve the order of ties. |  |
| `$arraySortWith[array;comparator]` | Performs a stable sort using an expression that returns a negative number, zero, or a positive number. At most 1000 items and 10000 comparisons. |  |
| `$arrayUnion[array;otherArray]` | Returns the union without duplicates, preserving the order of first occurrence. The two arrays can have at most 1000 items combined. |  |
| `$arrayUnique[array]` | Removes duplicates, keeping the first occurrence. |  |
| `$break` | Exits the innermost loop. Must be inside the body of repeat, forEach, or while. |  |
| `$caseCount` | Returns the number of cases in the current server. |  |
| `$caseList[page?;size?]` | Lists the server's cases. Page numbers start at 1, and the page size defaults to 10 with a maximum of 100. |  |
| `$ceil[value]` | Rounds up. |  |
| `$clamp[value;min;max]` | Clamps the value to the range. |  |
| `$continue` | Skips to the next iteration of the innermost loop. |  |
| `$date[timestamp?;format?;locale?]` | Formats a date. The timestamp is in ms, and the format is date/time/datetime/iso/relative. |  |
| `$decimal[a;operator;b;places?]` | Performs exact decimal arithmetic on text with up to 1000 digits. Division uses 18 decimal places by default, and ties round away from zero. |  |
| `$decimalCompare[a;b]` | Compares decimals without converting them to Number. Returns -1, 0, or 1. |  |
| `$decimalRound[value;places]` | Rounds a decimal represented as text. Ties round away from zero, and trailing zeros are removed. |  |
| `$endsWith[text;suffix]` | Checks whether the text ends with the suffix. |  |
| `$escapeMarkdown[text]` | Escapes special Markdown characters. |  |
| `$fixed[value;places?]` | Returns text with a fixed number of decimal places. |  |
| `$floor[value]` | Rounds down. |  |
| `$forEach[array;body;...]` | Concatenates the result of the body for each item, with $loopValue and $loopIndex. |  |
| `$formatBytes[bytes;places?;base?]` | Formats nonnegative bytes with 0–6 decimal places and a base of 1024 (KiB) or 1000 (kB). |  |
| `$formatNumber[value;locale?]` | Formats a number for the specified locale. |  |
| `$fromBase[text;base]` | Converts base 2–36 text to exact decimal text, with up to 1024 digits and no prefixes. |  |
| `$hasProp[value;key]` | Checks whether an object has an own property. |  |
| `$includes[text;search]` | Checks whether the text contains the search string. |  |
| `$incrementGuildVar[name;delta?]` | Atomically increments a persistent number and returns the new value. |  |
| `$incrementUserVar[name;delta?]` | Atomically increments a persistent number and returns the new value. |  |
| `$incrementVar[name;delta?]` | Atomically increments a persistent number and returns the new value. |  |
| `$jsonDecode[text]` | Decodes JSON text. Invalid JSON is an error. |  |
| `$jsonDelete[value;path]` | Returns a copy with the path removed; removes the element at an array index. A missing path leaves the value unchanged. |  |
| `$jsonEncode[value]` | Encodes a value as JSON text. |  |
| `$jsonEntries[value]` | Lists values or own key-value pairs from an object or array. |  |
| `$jsonGet[value;path;default?]` | Reads a path with dots and indexes, e.g. "a.0.b". Returns the default if the path is missing. |  |
| `$jsonKeys[value]` | Lists an object's own keys or an array's indexes. |  |
| `$jsonMerge[value;...]` | Deep-merges objects without mutating them. The last value wins, and arrays are replaced. |  |
| `$jsonSet[value;path;newValue]` | Returns a copy with the value at the path updated, without mutating the original. |  |
| `$jsonValues[value]` | Lists values or own key-value pairs from an object or array. |  |
| `$loopAccumulator` | The current $arrayReduce accumulator; empty outside the reduction. |  |
| `$loopIndex` | The current iteration index; empty outside loops. |  |
| `$loopValue` | The current iteration value; empty outside loops. |  |
| `$mention[id;type?]` | Mentions a user, role, or channel. The ID must be numeric. |  |
| `$object[key;value;...]` | Builds an object from key;value pairs. An odd number of arguments is an error. |  |
| `$padEnd[text;length;padding?]` | Pads the end of the text to the specified length. |  |
| `$padStart[text;length;padding?]` | Pads the start of the text to the specified length. |  |
| `$paginate[array;page;size]` | Returns a page of the array, with page numbers starting at 1. |  |
| `$parseDate[text]` | Converts date text to milliseconds. Invalid text is an error. |  |
| `$percent[part;total;places?]` | Formats part/total × 100 with %. The total must be positive, and decimal places must be 0–6 (default 2). |  |
| `$pullGuildVar[name;value]` | Removes all occurrences of the value from a persistent array. |  |
| `$pullUserVar[name;value]` | Removes all occurrences of the value from a persistent array. |  |
| `$pullVar[name;value]` | Removes all occurrences of the value from a persistent array. |  |
| `$pushGuildVar[name;value]` | Adds an item to a persistent array, creating the array if it is missing. |  |
| `$pushUserVar[name;value]` | Adds an item to a persistent array, creating the array if it is missing. |  |
| `$pushVar[name;value]` | Adds an item to a persistent array, creating the array if it is missing. |  |
| `$range[start;end;step?]` | Returns a sequence of at most 1000 numbers. |  |
| `$regexMatch[text;pattern;flags?;timeoutMs?]` | Runs a regular expression in an isolated worker. Supports the gimsu flags, with a default timeout of 500 ms, up to 1000 matches, and bounded output. |  |
| `$regexReplace[text;pattern;replacement;flags?;timeoutMs?]` | Runs a regular expression in an isolated worker. Supports the gimsu flags, with a default timeout of 500 ms, up to 1000 matches, and bounded output. |  |
| `$regexTest[text;pattern;flags?;timeoutMs?]` | Runs a regular expression in an isolated worker. Supports the gimsu flags, with a default timeout of 500 ms, up to 1000 matches, and bounded output. |  |
| `$relativeTime[timestamp;locale?]` | Describes the time relative to now, e.g. "2 days ago". |  |
| `$repeat[times;body;...]` | Repeats the body, reevaluating it on each iteration, and returns the concatenated results. |  |
| `$repeatText[text;times]` | Repeats text, up to 100000 characters. |  |
| `$round[value;places?]` | Rounds to the specified number of decimal places. |  |
| `$setGuildVarPath[name;path;newValue]` | Atomically updates a path in a persistent object, creates any missing structure, and returns the full value. |  |
| `$setUserVarPath[name;path;newValue]` | Atomically updates a path in a persistent object, creates any missing structure, and returns the full value. |  |
| `$setVarPath[name;path;newValue]` | Atomically updates a path in a persistent object, creates any missing structure, and returns the full value. |  |
| `$sliceText[text;start;end?]` | Returns a slice of characters with an exclusive end index. |  |
| `$sortLeft` | The left item in the arraySortWith comparator; empty outside it. |  |
| `$sortRight` | The right item in the arraySortWith comparator; empty outside it. |  |
| `$split[text;separator]` | Splits text. An empty separator returns individual characters. |  |
| `$startsWith[text;prefix]` | Checks whether the text starts with the prefix. |  |
| `$toBase[decimalInteger;base]` | Converts a safe integer or exact decimal text to base 2–36, with up to 1024 input digits. |  |
| `$truncate[text;limit;suffix?]` | Cuts the text at the limit and appends a suffix. |  |
| `$while[condition;body;...]` | Reevaluates the condition and body. At most 1000 iterations, with shared cancellation and budget. |  |

## messages

| Function | Description | Aliases |
|---|---|---|
| `$acknowledgePins` | Updates the read state of the current channel only; requires ReadMessageHistory for both author and bot. |  |
| `$attachment[url;name?]` | Builds an attachment spec without sending it. |  |
| `$bulkDelete[messages;channel?]` | Deletes 1 to 100 IDs with ManageMessages for both author and bot; preserves partial results without retrying the API. |  |
| `$bulkDeleteMyMessages[limit?;channel?]` | Deletes only the bot's messages in a window of up to 100 messages; requires ManageMessages for both author and bot, without the global session route. |  |
| `$bulkFetchMessages[windows]` | Fetches normalized messages in up to 10 visible channels (up to 100 messages total); each window has channelID, limit and an optional cursor. |  |
| `$cachedMessage[message]` | Looks up a message in the current channel's cache, without fetching the message from Fluxer; returns null if absent. |  |
| `$clearReactions[message;emoji?;channel?]` | Removes all reactions or only those of one emoji. |  |
| `$clearReadState` | Updates the read state of the current channel only; requires ReadMessageHistory for both author and bot. |  |
| `$createDM[user]` | Opens a DM with a user by ID, without sending a message; returns the normalized channel. |  |
| `$createPoll[question;answers;hours?;multiple?;anonymous?]` | Create a poll with answers from $array and return the message ID. |  |
| `$crosspost[message;channel?]` | Publishes an announcement message; requires ManageMessages for both author and bot in the channel. |  |
| `$crosspostSource[message;channel?]` | Looks up the source of a crossposted message; author and bot need ReadMessageHistory in the channel. |  |
| `$deleteAttachment[message;attachment;channel?]` | Removes an attachment from a message; own author or ManageMessages, always with the bot's authority. |  |
| `$deleteMessage[channelID;messageID]` | Deletes a message. |  |
| `$deleteMyChannelMessages` | Request deletion of all bot messages in this channel and its threads. Bot owners only. Both actors need ManageMessages and SendMessages. |  |
| `$dm[user;content]` | Sends a direct message and returns its ID; does not mention users automatically. |  |
| `$editMessage[channelID;messageID;text or embed]` | Edits a message. |  |
| `$endPoll[message]` | End the bot's poll. The author needs ManageMessages. |  |
| `$fetchMessage[channel;message;property?]` | Fetches a message and returns the object or a property. |  |
| `$fileBase64[base64;name;description?;spoiler?]` | Builds a base64 attachment for $sendAttachments; spoiler accepts true/false, without sending. |  |
| `$forward[destination;sourceChannel;message]` | Forwards a message to another channel and returns the new ID. |  |
| `$messageOptions[tts?;stickerIds?;flags?]` | Send options to merge with $jsonMerge and a payload with content or embeds. TTS requires SendTtsMessages; mentions, MentionEveryone. |  |
| `$messages[channel;limit?;before?;after?;around?]` | Lists messages, from newest to oldest; accepts only one cursor per call. |  |
| `$pin[message;channel?]` | Pins a message in the channel. |  |
| `$pinnedMessages[channel?;limit?]` | Lists pinned messages, from newest to oldest. |  |
| `$pinnedMessagesPage[channel?;limit?;before?]` | Paginates messages by pin date; returns messages, pinnedAt, hasMore and nextBefore. ISO cursor from the previous page. |  |
| `$pollInfo[message]` | Read a message poll and its public results. Return an empty string if there is no poll. |  |
| `$pollVoters[message;answer;limit?;after?]` | List voter IDs for a public poll with visible results. |  |
| `$preloadMessages[channels]` | Fetches the last message of up to 100 channels; takes an array of IDs and returns an object keyed by channel. |  |
| `$purgeMessages[limit;author?;channel?]` | Deletes up to 100 recent messages with an optional filter; requires ManageMessages for both author and bot. |  |
| `$react[emoji]` | Reacts to the message that ran the command. |  |
| `$reactionInfo[property;emoji;message;channel?]` | Reads a message's reaction aggregate; empty if absent, objects are JSON. |  |
| `$reactionUsers[message;emoji;limit?;after?;channel?]` | Lists IDs of users who reacted; limit from 1 to 100 and a per-user cursor. |  |
| `$reactionUsersPage[message;emoji;limit?;after?;channel?]` | Returns users with IDs, hasMore and nextAfter; limit from 1 to 100 and a per-user cursor. |  |
| `$refreshAttachmentUrls[urls]` | Refreshes up to 50 attachment URLs; bot owners only. |  |
| `$removeReaction[message;emoji;user?;channel?]` | Removes the bot's or a user's reaction from the message. |  |
| `$reply[text or embed]` | Replies without pings and without producing additional text. |  |
| `$searchMessages[text;channel?;limit?;cursor?;author?]` | Searches messages; returns indexing, messages, total and cursor. The cursor is the array returned by the previous page. |  |
| `$searchMessagesAdvanced[options]` | Searches by content, ID, author, mention, attachment, date and order filters; text is optional. Up to 100 results, options up to 32 KiB; page and cursor are mutually exclusive. |  |
| `$sendAttachments[channel;array;content?]` | Sends 1 to 10 URL/base64 attachments in the same message, with up to 10 MB of bytes. |  |
| `$sendFileBase64[channel;base64;name;content?]` | Decodes base64 and sends a binary attachment, returning the ID. |  |
| `$sendFiles[channel;url;name?;content?]` | Sends an attachment and returns the message ID. |  |
| `$sendMessage[channelID;text or embed]` | Sends a message and returns its ID. |  |
| `$unpin[message;channel?]` | Unpins a message from the channel. |  |

## moderation

| Function | Description | Aliases |
|---|---|---|
| `$ban[user;reason;historyDays?]` | Moderates with guards and hierarchy checks, without creating a case. |  |
| `$deafenMember[user;enable;reason]` | Moderates voice with permissions and hierarchy checks. |  |
| `$kick[user;reason]` | Moderates with guards and hierarchy checks, without creating a case. |  |
| `$modBan[user;reason;historyDays?]` | Moderates with guards and hierarchy checks and creates a case; sets $caseID. |  |
| `$modDeafenMember[user;enable;reason]` | Moderates voice with permissions and hierarchy checks, records a case, and sets $caseID. |  |
| `$modKick[user;reason]` | Moderates with guards and hierarchy checks and creates a case; sets $caseID. |  |
| `$modMoveMember[user;channelOrEmpty;reason]` | Moderates voice with permissions and hierarchy checks, records a case, and sets $caseID. |  |
| `$modMuteMember[user;enable;reason]` | Moderates voice with permissions and hierarchy checks, records a case, and sets $caseID. |  |
| `$modTimeout[user;duration;reason]` | Moderates with guards and hierarchy checks and creates a case; sets $caseID. |  |
| `$modUnban[user;reason]` | Moderates with guards and hierarchy checks and creates a case; sets $caseID. |  |
| `$moveMember[user;channelOrEmpty;reason]` | Moderates voice with permissions and hierarchy checks. |  |
| `$muteMember[user;enable;reason]` | Moderates voice with permissions and hierarchy checks. |  |
| `$timeout[user;duration;reason]` | Moderates with guards and hierarchy checks, without creating a case. |  |
| `$unban[user;reason]` | Moderates with guards and hierarchy checks, without creating a case. |  |

## music

| Function | Description | Aliases |
|---|---|---|
| `$musicClear` | Controls the player; requires the same voice channel or MoveMembers. |  |
| `$musicFilters[json?]` | Gets or replaces default filters via strict JSON (up to 5000 characters); requires the same channel or MoveMembers. |  |
| `$musicLoop[off\|track\|queue?]` | Gets or sets loop; requires the same channel or MoveMembers. |  |
| `$musicMove[from;to]` | Moves a track in the queue; indexes from 1. Requires the same channel or MoveMembers. |  |
| `$musicNowPlaying` | Returns the current track, position in ms, pause, volume and loop, without encoded. |  |
| `$musicPause` | Controls the player; requires the same voice channel or MoveMembers. |  |
| `$musicPlay[query;index?]` | Queues a track from the search/playlist (index from 1), connects to the author's voice and starts if idle. |  |
| `$musicQueue[page?]` | Lists up to 25 queue tracks; pages start at 1. |  |
| `$musicRemove[index;count?]` | Removes up to 25 tracks from the queue (index from 1); requires the same channel or MoveMembers. |  |
| `$musicResume` | Controls the player; requires the same voice channel or MoveMembers. |  |
| `$musicSearch[query;limit?]` | Searches up to 25 tracks; query up to 500 characters, without encoded blobs. |  |
| `$musicSeek[ms]` | Seeks to a position in milliseconds; requires a seekable track and the same channel or MoveMembers. |  |
| `$musicShuffle` | Controls the player; requires the same voice channel or MoveMembers. |  |
| `$musicSkip` | Controls the player; requires the same voice channel or MoveMembers. |  |
| `$musicStop[clearQueue?]` | Stops playback; clears the queue by default. Requires the same channel or MoveMembers. |  |
| `$musicVolume[volume?]` | Gets or sets an integer volume from 0 to 200; requires the same channel or MoveMembers. |  |

## network

| Function | Description | Aliases |
|---|---|---|
| `$http[method;url;body?;headers?]` | Performs an HTTP request with timeout and response limit; returns the body. |  |
| `$httpChunk` | Current UTF-8 chunk of httpStream; empty outside the callback. |  |
| `$httpChunkIndex` | Zero-based index of the text chunk in httpStream; empty outside it. |  |
| `$httpJson[method;url;body?;headers?]` | Like $http, but decodes the response as JSON. |  |
| `$httpMultipart[method;url;parts;headers?]` | Sends form parts with text value or binary base64; returns the response body. |  |
| `$httpStream[method;url;callback;body?;headers?]` | Consumes a response in UTF-8 chunks and re-evaluates callback; up to 1000 chunks, with backpressure, cancellation, and the command's HTTP policy. |  |

## roles

| Function | Description | Aliases |
|---|---|---|
| `$addRole[user;role]` | Adds a role to the user. |  |
| `$botRole[role;add]` | Add (true) or remove (false) a bot role. Requires ManageRoles for both actors and checks hierarchy. |  |
| `$createRole[name;color?;permissions?]` | Creates a role; color as #RRGGBB or number; comma-separated permissions. |  |
| `$deleteRole[role]` | Deletes a role from the server. |  |
| `$editRole[role;name?;color?;permissions?]` | Edits a role; empty text keeps each field unchanged. |  |
| `$hasRole[user;role]` | Checks whether the user has the role. |  |
| `$moveRole[role;position]` | Moves a role with author and bot authorization and hierarchy checks; position starts at 1. |  |
| `$removeRole[user;role]` | Removes a role from the user. |  |
| `$replaceSelfAssignableRoles[sections]` | Replace all self-assignable role sections. An empty list removes all sections. Guild owner only. |  |
| `$resetRoleHoistPositions` | Resets role hoist positions to zero; requires ManageRoles and hierarchy over all affected roles. |  |
| `$role[role;property?]` | Resolves a role in the current server; returns the role or a property. |  |
| `$roleHasPermission[role;permission]` | Checks a role permission in the current server, respecting Administrator. |  |
| `$roleMemberCounts` | Count members by role excluding @everyone. Both actors need ManageRoles. |  |
| `$roles` | Lists server roles ordered by position. |  |
| `$setMemberRoles[user;roles;reason]` | Atomically replaces a member's roles; up to 100 IDs as strings, empty array clears them. Requires ManageRoles and hierarchy. |  |
| `$setRoleHoistPositions[positions]` | Sets hoist positions for 1 to 100 roles by id/position; null equals zero. Requires ManageRoles and hierarchy. |  |
| `$setRolePositions[positions]` | Repositions 1 to 100 roles by id/position; validates the entire batch, permissions, and hierarchy before calling the API. |  |

## schedule

| Function | Description | Aliases |
|---|---|---|
| `$editSchedule[id;options]` | Edits your schedule, cron/timezone, policy, and retry; setting interval or cron to null removes the corresponding recurrence. |  |
| `$failedSchedules` | Lists your scheduled executions that ended in failure. |  |
| `$pauseSchedule[id]` | Pauses your schedule, preserving its due time and retry policy. |  |
| `$resumeSchedule[id;duration?]` | Resumes your schedule; optional duration sets a new due time from now. |  |
| `$retrySchedule[execution;duration?]` | Reschedules one of your operational failures; guards and moderation side effects prevent re-execution. |  |
| `$schedule[duration;command;input?;retry?]` | Schedules a one-time execution; retry accepts maxAttempts, retryDelayMs, retryBackoff, retryJitter, and priority (-1000 to 1000). |  |
| `$scheduleCron[expression;timezone;command;input?;options?]` | Schedules a five-field cron in an IANA timezone; options accept missedRun (run-once or skip) and retry with jitter and priority. |  |
| `$scheduleEvery[duration;command;input?;retry?]` | Schedules a recurring execution; retry accepts maxAttempts, retryDelayMs, retryBackoff, retryJitter, and priority (-1000 to 1000). |  |
| `$scheduleHistory` | Lists the history of your schedules in the current server. |  |
| `$schedules` | Lists schedules in the current server. |  |
| `$unschedule[id]` | Cancels a schedule; returns true/false. |  |

## sdk

| Function | Description | Aliases |
|---|---|---|
| `$cdnURL[type;id?;memberIdOrHashOrSize?;hashOrSizeOrFormat?;sizeOrFormat?;format?]` | Uses the current instance without network access. Types: media/static (base only); defaultAvatar (ID/index); avatar/displayAvatar/banner (ID;hash?;size?;format?); memberAvatar/memberBanner (server;user;hash?;size?;format?); guildIcon/guildBanner/guildSplash (server;hash?;size?); emoji/sticker (ID;size?;animated?). If the hash is missing, returns null or the default avatar for displayAvatar. |  |
| `$flags[family;operation;mask?;other?]` | Families: bits, permissions, message, user, publicUser, systemChannel, threadMember, memberProfile, attachment, embedMedia, gatewayIdentify, guildOperations. Operations: table, resolve, add, remove, equals, has, any, missing, names, serialize. Masks are up to 128 bits and can be a name, a decimal, or a list (128 values, 4 levels). Masks are returned as decimal text. For permissions, Administrator implies all permissions in queries. |  |
| `$instanceValue[operation;value?]` | Computes values without network discovery: normalize/discoveryURL (base URL), parse (document), resolve (document or partial endpoints; uses defaults if omitted). Does not modify the client. |  |
| `$inviteURL[code;base?]` | Builds an invite URL without accessing the network. If no base is provided, uses the instance base. |  |
| `$sdkCacheLimit[normalizeOrResolve;value?;default?]` | Computes cache limits without reading or changing the actual cache: normalize (value or empty;default) or resolve (optional object). null represents an unlimited cache. |  |
| `$sdkCollection[operation;pairs;arg1?;arg2?;arg3?]` | Local collection of up to 1000 unique [key, value] pairs, without access to the actual cache. Operations: clone, concat (other pairs), first/last/random (count?), values, text, describe (capacity?), set (key;value;capacity?), partition (predicate), sweep (predicate?). Predicates use $loopValue (the pair) and $loopIndex. set returns entries/evicted (the removed least recently used pair, or null); sweep returns entries/removed. |  |
| `$sdkConstant[name;key?]` | Reads an allowlisted SDK constant or one of its own keys (e.g. ChannelType, ErrorCodes, DEFAULT_INSTANCE_ENDPOINTS). BigInt is converted to decimal text; a missing key returns null. |  |
| `$sdkError[infoOrTextOrIsFluxer;operation]` | Runs the operation once and catches only genuine SDK errors. info returns allowlisted metadata, text summarizes the type/code, and isFluxer checks for FluxerError. On success, returns null or false. Never exposes the message, URL, body, or cause; other errors propagate. |  |
| `$sdkFormat[operation;value;option?;suffix?]` | Formats values: color (integer→hex), resolveColor (hex, RGB, or a typed integer), timestamp (epoch in ms;style?), emoji (parseEmoji object), truncate (text;limit;suffix?). |  |
| `$sdkParse[operation;value;prefix?]` | Parses values without network access. Operations: prefix (text;prefix), userMention, roleMention, emoji, shortcode, guildInvite, groupDmInvite, uploadedAttachment, isRecord, record, number, and string. Incompatible types return null or false. |  |
| `$snowflake[operation;value]` | Operations: valid, parse (exact decimal as text), timestamp (ms), date (ISO), deconstruct (fields and ISO date), fromTimestamp (ms→decimal). Use text for large IDs. |  |

## storage

| Function | Description | Aliases |
|---|---|---|
| `$case[number]` | Queries a case in the current server. |  |
| `$dataTransaction[operations]` | Atomically executes 1–100 JSON get/set/delete/increment/expire/ttl operations across scopes; returns results in order. |  |
| `$deleteGuildVar[name]` | Removes a persistent variable from the scope. |  |
| `$deleteUserVar[name]` | Removes a persistent variable from the scope. |  |
| `$deleteVar[name]` | Removes a persistent variable from the scope. |  |
| `$expireGuildVar[name;ttlMs]` | Sets expiration in milliseconds; null removes TTL, zero expires immediately. Returns whether the value existed. |  |
| `$expireUserVar[name;ttlMs]` | Sets expiration in milliseconds; null removes TTL, zero expires immediately. Returns whether the value existed. |  |
| `$expireVar[name;ttlMs]` | Sets expiration in milliseconds; null removes TTL, zero expires immediately. Returns whether the value existed. |  |
| `$getGuildVar[name;default?]` | Reads a persistent variable from the scope. |  |
| `$getUserVar[name;default?]` | Reads a persistent variable from the scope. |  |
| `$getVar[name;default?]` | Reads a persistent variable from the scope. |  |
| `$queryVars[scope;options?]` | Queries global/guild/user variable prefixes; options prefix, after, and limit (1–100); returns entries and nextCursor. |  |
| `$setGuildVar[name;value;ttlMs?]` | Saves a variable in the scope; optional TTL in milliseconds. Without TTL, the value is persistent. |  |
| `$setUserVar[name;value;ttlMs?]` | Saves a variable in the scope; optional TTL in milliseconds. Without TTL, the value is persistent. |  |
| `$setVar[name;value;ttlMs?]` | Saves a variable in the scope; optional TTL in milliseconds. Without TTL, the value is persistent. |  |
| `$ttlGuildVar[name]` | Returns remaining TTL in milliseconds; -1 if persistent, -2 if missing or expired. |  |
| `$ttlUserVar[name]` | Returns remaining TTL in milliseconds; -1 if persistent, -2 if missing or expired. |  |
| `$ttlVar[name]` | Returns remaining TTL in milliseconds; -1 if persistent, -2 if missing or expired. |  |

## threads

| Function | Description | Aliases |
|---|---|---|
| `$activeThreads` | Lists the server's active threads and their memberships. |  |
| `$addThreadMember[thread;user]` | Adds or removes a thread member. |  |
| `$archivedThreads[channel;type?;limit?;before?]` | Paginates archived threads: public/private use an ISO timestamp; joined uses an ID. |  |
| `$archiveThread[thread;lock?]` | Archives a thread; lock accepts true/false. |  |
| `$createThread[name;channel?;message?;autoArchive?]` | Creates a thread in the current or given channel. |  |
| `$editThread[thread;options]` | Edits name, archiving, locking, duration, slowmode and tags; requires ManageChannels. |  |
| `$editThreadDefaults[channel;options]` | Sets the default autoArchiveDuration and slowmode, null clears; requires ManageChannels for both author and bot. |  |
| `$editThreadSelf[thread;options]` | Edits only the bot's membership: flags, muted and muteConfig. Requires ViewChannel for both author and bot. |  |
| `$forumPost[channel;title;content;tags?]` | Creates a forum/media post; comma-separated tags. |  |
| `$joinThread[thread]` | Makes the bot join the thread. |  |
| `$leaveThread[thread]` | Makes the bot leave the thread. |  |
| `$lockThread[thread;lock]` | Locks or unlocks a thread with true/false and ManageChannels for both author and bot. |  |
| `$removeThreadMember[thread;user]` | Adds or removes a thread member. |  |
| `$searchThreads[channel;name?;limit?;offset?]` | Searches threads; returns threads, total, hasMore, indexing and retryAfter. |  |
| `$threadInfo[property;thread]` | Reads a public thread field in the current server; memberships and tags are JSON. |  |
| `$threadMember[thread;user?]` | Fetches a thread member with flags and mute state; the default user is the author. |  |
| `$threadMembers[thread;limit?;after?]` | Lists thread members with a limit from 1 to 100 and a per-user cursor. |  |
| `$unarchiveThread[thread]` | Unarchives a thread. |  |

## users

| Function | Description | Aliases |
|---|---|---|
| `$applyForDiscovery[options]` | Submits a discovery application; description, primaryCategoryId, keywords and primaryLanguage. Requires ManageGuild for both author and bot. |  |
| `$auditLogs[limit?]` | Audit logs of the current server; default 50, maximum 100. |  |
| `$avatar[id;size?]` | Avatar URL; size from 16 to 4096; empty if absent. |  |
| `$banInfo[property;user]` | Fetches a ban in the current server with BanMembers for both author and bot; empty when absent. |  |
| `$bans[limit?]` | Bans of the current server; default 50, maximum 1000. |  |
| `$botNickname[nickname]` | Set the bot's nickname in this guild. Empty clears it. The author needs ManageNicknames and the bot needs ChangeNickname. |  |
| `$channelCounts[channel?;timeout?]` | Requests live channel counts from the gateway, waiting for the matching event. |  |
| `$deleteMyMessages` | Requests deletion of all the bot's messages in the current server, without sudo credentials; requires bot owner and ManageMessages for both author and bot. |  |
| `$discoveryStatus` | Looks up the application, eligibility and member minimum; requires ManageGuild for both author and bot. |  |
| `$displayName[id]` | User's display name; empty if it does not exist. |  |
| `$editDiscoveryApplication[options]` | Edits a discovery application with full validation and ManageGuild for both author and bot. |  |
| `$editGuild[options]` | Edits name, icon, banner, system/AFK channel and AFK timeout; requires ManageGuild for both author and bot. |  |
| `$editMember[user;options]` | Edits nickname and/or roles in one call with a required reason; validates permissions, hierarchy and roles for the whole batch. |  |
| `$guild[property?]` | Current server, or one of its own properties. |  |
| `$guildBanner[size?]` | Current server's banner URL; empty if absent. |  |
| `$guildCounts[timeout?]` | Requests live member and online counts from the gateway; timeout in milliseconds. |  |
| `$guildFeatures` | Returns the current server's features as an array; requires support for the feature. |  |
| `$guildIcon[size?]` | Current server's icon URL; empty if absent. |  |
| `$guildMe[property?]` | Fetches the bot's member in the current server; the optional field follows the member whitelist, without native cache. |  |
| `$leaveGuild` | Removes the bot from the current server; only the server owner can run it. |  |
| `$member[id;property?]` | Member of the current server, or a property; empty if it does not exist. |  |
| `$memberCount` | Total members of the current server. |  |
| `$members[limit?]` | Members of the current server; default 50, maximum 1000. |  |
| `$nickname[user;nickname;reason]` | Changes a nickname with permission and hierarchy checks; empty removes it. Returns the member. |  |
| `$searchMembers[name;limit?;offset?]` | Searches members by name; returns members, total, hasMore and indexing. |  |
| `$selfGuilds[counts?]` | Lists the bot's servers, optionally with counts; bot owners only. |  |
| `$selfLeaveGuild` | Removes the bot from the current server without sudo credentials; requires bot owner and server owner. |  |
| `$selfUser` | Fetches normalized data for the authenticated user; bot owners only. |  |
| `$setActivity[activity;type?]` | Sets the activity with online status. |  |
| `$setPresence[status;activity?;type?]` | Sets presence: status and optional activity (playing by default). |  |
| `$setStatus[status]` | Sets the presence status; clears the activity. |  |
| `$transferOwnership[user;confirmation]` | Transfers ownership with the TRANSFERIR confirmation; author and bot must be owners, the target must be a human member. |  |
| `$user[id;property?]` | User by ID, or one of its own properties; empty if it does not exist. |  |
| `$userBanner[id;size?]` | User's banner URL; size from 16 to 4096; empty if absent. |  |
| `$userCreated[id]` | Account creation time in milliseconds; empty if it does not exist. |  |
| `$userProfile[user]` | Fetches the user, the global profile and the current server's profile/member when available. |  |
| `$withdrawDiscoveryApplication` | Withdraws the current server's application; requires ManageGuild for both author and bot. |  |

## values

| Function | Description | Aliases |
|---|---|---|
| `$and[a;b;...]` | Logical AND with short-circuit evaluation. |  |
| `$eq[a;b]` | Compares textual equality. |  |
| `$join[separator;value;...]` | Joins values. |  |
| `$length[text]` | Text transformation. |  |
| `$lowercase[text]` | Text transformation. |  |
| `$math[a;operator;b]` | Computes +, -, *, /, or % without eval. |  |
| `$ne[a;b]` | Compares textual inequality. |  |
| `$not[value]` | Inverts a condition. |  |
| `$or[a;b;...]` | Logical OR with short-circuit evaluation. |  |
| `$prop[object;property]` | Gets an own property from an object. |  |
| `$random[min;max]` | Random integer with both bounds inclusive. |  |
| `$replace[text;search;replacement]` | Replaces all literal occurrences. |  |
| `$timestamp` | Unix timestamp in milliseconds. |  |
| `$trim[text]` | Text transformation. |  |
| `$uppercase[text]` | Text transformation. |  |

## voice

| Function | Description | Aliases |
|---|---|---|
| `$botVoiceChannel` | Returns the channel of the bot's connection or empty text. |  |
| `$botVoiceState[selfMute?;selfDeaf?]` | Updates the bot's mute/deaf; requires the bot's same channel or MoveMembers. |  |
| `$entranceSound[channel]` | Play the bot's entrance sound. The author and bot must be in the voice channel. |  |
| `$soundboard[default?]` | List guild sounds or pass true for default sounds. |  |
| `$soundCreate[name;dataURI;volume?]` | Create an MP3 or OGG sound with volume from 0 to 1. |  |
| `$soundDelete[sound]` | Remove a guild sound. |  |
| `$soundEdit[sound;name;volume?]` | Edit the name and volume of a sound. |  |
| `$soundInfo[sound]` | Fetch a guild sound. |  |
| `$soundSend[channel;sound;sourceGuild?]` | Play a sound in a connected voice channel. |  |
| `$soundSource[guild;sound]` | Read the public profile of the guild that owns this sound. |  |
| `$stageEnd[channel;disconnect?]` | End a stage. Disconnecting members requires MoveMembers. |  |
| `$stageInfo[channel]` | Fetch the live stage in a channel. |  |
| `$stageRequest[channel;enabled]` | Raise or lower the bot's hand on stage. |  |
| `$stageRole[user?]` | Read a stage role. Defaults to the bot. |  |
| `$stages` | List visible cached stages. |  |
| `$stageSpeaker[channel;enabled;user?]` | Invite a user to speak or move them to the audience. Defaults to the bot. |  |
| `$stageStart[channel;topic;notify?]` | Start a stage. Notification requires MentionEveryone. |  |
| `$stageTopic[channel;topic]` | Edit a live stage topic. |  |
| `$voiceChannelOf[user?]` | Looks up the user's voice state in the server; does not expose the authenticated session. |  |
| `$voiceJoin[channel?;role?]` | Joins voice. For a stage channel, use audience or speaker. |  |
| `$voiceLeave[channel?]` | Leaves voice; requires the bot's same channel or MoveMembers, even without a connection. |  |
| `$voiceMembers[channel?]` | Lists up to 100 participants; default: the author's voice channel. |  |
| `$voiceParticipantID[identity]` | Extract the user ID of a direct or relayed voice participant. |  |
| `$voiceState[user?]` | Looks up the user's voice state in the server; does not expose the authenticated session. |  |
| `$voiceStates` | Lists up to 100 voice states of the server, without sessions. |  |
| `$voiceStatus` | Returns connection, channel, server, playback and volume; does not expose endpoint/token. |  |
| `$voiceStop` | Stops audio and video; requires the bot's same channel or MoveMembers. |  |
| `$voiceVolume[volume?]` | Reads or sets an integer volume from 0 to 200; requires the bot's same channel or MoveMembers. |  |

## webhooks

| Function | Description | Aliases |
|---|---|---|
| `$createWebhook[channel;name]` | Create a webhook and return its public details without a token. |  |
| `$deleteWebhook[id;token?]` | Deletes a webhook in the current server with ManageWebhooks; token does not bypass authorization. |  |
| `$deleteWebhookMessage[webhook;message;thread?]` | Deletes a webhook message with author and bot ManageWebhooks, without passing the token in the script. |  |
| `$editWebhook[id;name;token?]` | Renames a webhook in the current server with ManageWebhooks; without a token, uses bot authentication. |  |
| `$editWebhookMessage[webhook;message;text;thread?]` | Edits up to 2000 characters of a webhook message, without automatic mentions; requires author and bot ManageWebhooks. |  |
| `$fetchWebhookMessage[webhook;message;thread?]` | Fetches a webhook message with author and bot ManageWebhooks; the script does not receive the token. |  |
| `$guildWebhooks` | List guild webhooks without tokens. The author and bot need ManageWebhooks. |  |
| `$sendWebhook[id;token;text]` | Sends via a webhook in the current server with author and bot ManageWebhooks; token does not bypass authorization. |  |
| `$webhookCallback[webhook;service;object;event?;delivery?]` | Send a github, slack, instatus or libredesk object. Bot owners only. Event and delivery are for GitHub. |  |
| `$webhookInfo[property;id]` | Reads a webhook in the current server with author and bot ManageWebhooks; never exposes the token. |  |
| `$webhookProfile[webhook]` | Look up the delivery profile with an internal token. Both actors need ManageWebhooks. The token stays private. |  |
| `$webhooks[channel?]` | List webhooks without tokens. Defaults to the current channel. |  |
