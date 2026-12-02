# Function mode: scripting language

Function mode is optional and requires an engine: pass `engine: functions()`
from `yuzuha/functions` in the bot options, or call `bot.useEngine(...)` later.
The CLI provides the engine automatically. Native commands do not use this language.

## Syntax

```text
$reply[Olá, $username!]
```

Functions begin with `$`, have names without spaces, and take arguments between
`[` and `]`, separated by `;`. Function names are case-insensitive; variable
names are case-sensitive. A call with no arguments can omit the brackets.
`$reply[]` is invalid because it does not supply an argument.

```text
$reply[$uppercase[$username]]
```

Escape literal characters with `\$`, `\[`, `\]`, `\;`, or `\\`. Balanced
brackets within an argument are also treated as literal, so you can pass JSON
without escaping each level:

```text
$httpJson[POST;https://exemplo.com;[1,2,3]]
```

Quotation marks are not special delimiters in this language. If your text
contains `;`, escape it. In JS/TS, use `String.raw` to preserve the escapes:

```ts
const code = String.raw`$reply[Preço: \$10\; opções: \[A\] e \[B\]]`;
```

## Execution and values

Calls run in the order they appear, from top to bottom and left to right.
Each argument is evaluated at most once per call. Functions that perform
actions usually return an empty string; `$sendMessage` returns an ID.

A standalone expression preserves its typed value: a boolean, number, or
object. Interpolating a value into text converts it to a string. A standalone
object surrounded by spaces and line breaks also retains its type, so embeds
can span multiple lines. Read object properties with `$prop[objeto;nome]`:
putting `.id` after `$get[...]` produces literal text, not a property lookup.

```text
$let[total;$math[2;+;3]]
$reply[Total: $get[total]]
```

Any remaining top-level literal text is sent as an automatic reply at the
end, with leading and trailing spaces and line breaks removed. Use `$reply`
when you need exact control over what is sent.

```text
Olá, $username!
```

Data returned by `$message`, `$username`, or JS functions is treated as values.
Even if it contains `$ban[...]`, it is never recompiled as a script.

## Conditionals and guards

```text
$if[$eq[$authorID;123];$reply[Olá, dono!];$reply[Olá!]]
```

Only the selected branch runs. `$and` and `$or` also stop as soon as the
result is known. This version uses `$if[condição;então;senão]`; there are no
`$endif` or `$else` blocks.

```text
$onlyIf[$mentioned[1]!=;Mencione um membro.]
$onlyIf[$messageSlice[1]!=;Informe o motivo.]
```

Text conditions accept `==`, `!=`, `>`, `<`, `>=`, and `<=`. Equality
compares strings, while ordering comparisons are numeric. For arbitrary data,
prefer `$eq[a;b]` and `$ne[a;b]` to avoid ambiguity when the text itself
contains operators. Empty strings, `false`, `0`, `null`, and `undefined` are
falsy. Other strings are truthy.

When `$onlyIf`, permission guards, or `$requireGuild` fail, they stop the
command and send a message to the user. `$stop` ends execution without an
automatic reply. `$try[operação;fallback]` catches operational failures, but
not guard failures, execution limit violations, or partially completed
moderation actions.

## Message arguments

For `!ban @membro spam no chat`:

| Expression | Result |
|---|---|
| `$mentioned[1]` | ID of the first mentioned user |
| `$message` | Full text after the command name |
| `$message[0]` | First argument, the mention |
| `$messageSlice[1]` | `spam no chat` |
| `$messageSlice[1;2]` | `spam` |

`mentioned` starts at **1**; `message` and `messageSlice` start at **0**.
A missing mention returns an empty string. Message arguments support single
or double quotes and backslash escapes. `messageSlice` joins the tokens with a
single space and does not preserve the original spacing or quotes; `$message`
preserves the text.

## Moderation shortcuts

```text
$modBan[$mentioned[1];$messageSlice[1]]
$reply[Membro banido. Caso #$caseID.]
```

`modBan` checks the server, target, reason, command author and bot
permissions, server ownership, and hierarchy. Message history is kept by
default; the optional third argument deletes 0 to 7 days of messages.
`ban` performs the same checks but does not create a case.

```text
$modKick[$mentioned[1];$messageSlice[1]]
$reply[Membro removido. Caso #$caseID.]
```

```text
$modTimeout[$mentioned[1];10m;$messageSlice[1]]
$reply[Membro silenciado. Caso #$caseID.]
```

`timeout` accepts durations of up to 28 days and cannot be applied to
administrators. `unban` accepts an ID without requiring the user to be a
member of the server. All these actions require a reason and run after their
checks without prompting for confirmation. To ask for confirmation first,
use `$confirm`.

## Interactions and collectors

```text
$onlyIf[$confirm[30;Confirmar banimento?];Cancelado.]
$modBan[$mentioned[1];$messageSlice[1]]
```

| Function | Result |
|---|---|
| `$awaitMessage[segundos;usuario?;canal?]` | Content of the next message, or an empty string on timeout |
| `$awaitReaction[segundos;emoji?;mensagem?]` | ID of the user who reacted, or an empty string on timeout |
| `$confirm[segundos;texto?]` | `true` for ✅; `false` for ❌, a timeout, or any other reaction |

`$confirm` replies with the question, adds ✅ and ❌ reactions, and accepts
only the command author's reaction. `$awaitMessage` and `$awaitReaction` use
the current message by default. Supply durations as plain seconds (`30`) or
in the format accepted by `parseDuration` (`500ms`, `5s`, `10m`).
The `limits.timeoutMs` deadline is checked between calls. `$awaitMessage`,
`$awaitReaction`, and `$confirm` use `call.wait`, so waiting does not count
toward the deadline. HTTP functions do the same while a request is in flight.

## Embeds

Separate each part with `;`, even when it appears on a separate line:

```text
$reply[$embed[
  $title[Perfil];
  $description[Informações do membro];
  $color[#EACB1A];
  $field[Nome;$username;true];
  $field[ID;$authorID;true];
  $footer[Yuzuha]
]]
```

Limits: 256 characters for the title, 4096 for the description, 2048 for the
footer, up to 25 fields, 256 characters per field name, 1024 per field value,
and 6000 characters of text in total. A text `$reply` accepts up to 2000
characters. Messages sent through the Yuzuha adapter have pings disabled.

## State and cases

```text
$setGuildVar[boasVindas;Olá!]
$reply[$getGuildVar[boasVindas;Bem-vindo!]]
```

`Var` uses the store's global scope, `GuildVar` is scoped to the server, and
`UserVar` is scoped to the command author. Names are local to their scope.
For concurrent increments, use a JS transaction with `ctx.store.update`:
a get followed by a set in a script is not a single transaction.

```text
$let[caso;$case[1]]
$onlyIf[$get[caso];Caso não encontrado.]
$reply[Motivo: $prop[$get[caso];reason]]
```

Composite functions read and write in the same store transaction:

| Function | Effect and return value |
|---|---|
| `$incrementVar[nome;delta?]` | Adds a finite delta (default `1`) and returns the new number |
| `$pushVar[nome;valor]` | Appends a JSON item and returns the new array |
| `$pullVar[nome;valor]` | Removes all occurrences of the value and returns the new array |
| `$setVarPath[nome;caminho;novo]` | Updates a path in a persistent object and returns the full value |
| `$caseList[página?;tamanho?]` | 1-based page of server cases; default page size 10, maximum 100 |
| `$caseCount` | Number of cases in the current server |

`Var`, `GuildVar`, and `UserVar` offer the same variants. `increment` accepts
a stored numeric string. `push` creates an array if the key does not exist
and fails if the current value is not an array. `set*Path` creates
intermediate objects and arrays, accepts an empty path to replace the entire
value, and does everything in the same store transaction.

## Objects, arrays, and JSON

| Function | Use |
|---|---|
| `$object[chave;valor;...]` | Builds an object; requires an even number of arguments |
| `$jsonEncode[valor]` / `$jsonDecode[texto]` | Encodes and decodes JSON |
| `$jsonGet[valor;caminho;padrão?]` | Reads a dot-separated path with optional indices, such as `a.0.b` |
| `$jsonSet[valor;caminho;novo]` | Returns a modified copy without changing the original |
| `$jsonDelete[valor;caminho]` | Returns a copy without the value at the path; removes an array element at its index |
| `$jsonMerge[valor;...]` | Deep-merges objects; the last one wins |
| `$jsonKeys[valor]` | Object keys or array indices |
| `$jsonValues[valor]` / `$jsonEntries[valor]` | Own property values or `[chave, valor]` pairs |
| `$hasProp[valor;chave]` | Checks for an own property |
| `$array[valor;...]` | Builds an array |
| `$arrayPush[array;valor;...]` | Returns a new array with the items appended |
| `$arrayGet[array;índice;padrão?]` | Item at the given index, or the default if missing |
| `$arrayLength`, `$arraySlice`, `$arrayIncludes`, `$arrayIndexOf` | Inspects and slices arrays |
| `$arrayJoin[array;separador]` | Converts items to strings and joins them |
| `$arraySort[array;direção]` | Sorts a copy of the array in `asc` or `desc` order |
| `$arrayReverse`, `$arrayUnique` | Reverses and deduplicates without mutating the array |
| `$arrayConcat[array;...]`, `$arrayFlat[array;profundidade?]` | Concatenates arrays or flattens up to 64 levels |
| `$arrayChunk[array;tamanho]` | Splits an array into groups, keeping a partial final group |
| `$arrayMap[array;expressão]`, `$arrayFilter[array;expressão]` | Transforms or filters up to 1000 items |
| `$arraySome[array;expressão]`, `$arrayEvery[array;expressão]` | Short-circuiting predicates; an empty array returns `false`/`true`, respectively |
| `$arrayFind[array;expressão]` | First matching item, or `null` |
| `$arrayReduce[array;inicial;expressão]` | Reduces an array with `$loopAccumulator` |
| `$arraySortBy[array;chave;direção?]` | Computes the sort key once per item; `asc`/`desc` preserve the order of tied items |
| `$range[início;fim;passo?]` | Inclusive sequence; maximum 1000 items |
| `$paginate[array;página;tamanho]` | 1-based page |

In `$array`, `$object`, `$push*`, `$pull*`, and `$set*Path`, text that
exactly matches a scalar literal becomes a number, boolean, or `null`:
`1` becomes a number and `true` becomes a boolean. Outside these functions,
interpolation still produces text. Invalid paths and malformed JSON raise
errors with stable codes. `$jsonSet` preserves input text; use `$set*Path`
when the value needs scalar conversion.

Paths access only own properties. Keys such as `__proto__` are ordinary data
in `$object`, `$jsonSet`, and `$jsonMerge`; they do not modify prototypes.
Writing to arrays by path accepts indices from **0 to 9999**. This restriction
also applies to `$setVarPath`, `$setGuildVarPath`, and `$setUserVarPath`.

Callbacks receive `$loopValue` and `$loopIndex` without converting strings
to code:

```text
$arrayMap[$range[1;3];$math[$loopValue;*;2]]
$arrayFilter[$range[1;5];$loopValue>2]
$arrayReduce[$range[1;4];0;$math[$loopAccumulator;+;$loopValue]]
```

The results are `[2,4,6]`, `[3,4,5]`, and `10`. Each expression is evaluated
again for each item. Callbacks share the script's call, depth, output, and time
limits. Outer loop variables are restored even if an error occurs.
`$arraySortBy` requires the keys to be either all finite numbers or all strings
for consistent ordering. `$loopValue` preserves `null`, `false`, and `0`.
`$arrayReduce` requires an initial value and returns it when the array is empty.

## Text, numbers, and dates

| Function | Use |
|---|---|
| `$split[texto;separador]` | Splits text; an empty separator returns individual characters |
| `$sliceText[texto;início;fim?]` | Slices by Unicode character, with an exclusive end index |
| `$includes`, `$startsWith`, `$endsWith` | Tests for a substring, prefix, or suffix |
| `$padStart[texto;tamanho;preenchimento?]`, `$padEnd[...]` | Pads text for alignment |
| `$repeatText[texto;vezes]`, `$truncate[texto;limite;sufixo?]` | Repeats and truncates text |
| `$escapeMarkdown[texto]` | Escapes special Markdown characters |
| `$mention[id;tipo]` | Generates a user, role, or channel mention |
| `$round[valor;casas?]`, `$floor`, `$ceil`, `$abs`, `$clamp` | Rounds numbers, takes the absolute value, and clamps to a range |
| `$fixed[valor;casas?]`, `$formatNumber[valor;local?]` | Formats numbers as localized text |
| `$date[timestamp?;formato;local?]` | Formats a date as `iso`, `date`, `time`, `datetime`, or `relative` |
| `$relativeTime[timestamp;local?]`, `$parseDate[texto]` | Formats time relative to now and parses dates |

Locales use `Intl` and default to `pt-BR` when omitted. `$parseDate` accepts
the formats recognized by `Date.parse`. Timestamps are always returned in
milliseconds.

## Loops

```text
$forEach[$array[a;b;c];$loopValue]
```

| Function | Behavior |
|---|---|
| `$repeat[vezes;corpo;...]` | Repeats the body and concatenates the results |
| `$forEach[array;corpo;...]` | Runs the body for each item |
| `$loopIndex` / `$loopValue` | Index and item for the current iteration; empty outside loops |
| `$loopAccumulator` | Accumulator for the current reduction; empty outside reductions |

The body can span multiple arguments and is **re-evaluated** on each iteration,
so `$let` and `$increment` can act as accumulators. The maximum is 1000
iterations. Previous loop variables are restored at the end, even if an error
occurs. Output size is checked while building the result, before the next
iteration runs.

## Scheduling

```text
$schedule[10m;lembrete;tomar água]
$scheduleEvery[1h;status;]
```

| Function | Result |
|---|---|
| `$schedule[duração;comando;entrada?]` | ID of the one-time schedule |
| `$scheduleEvery[duração;comando;entrada?]` | ID of the recurring schedule |
| `$schedules` | Schedules for the current server |
| `$unschedule[id]` | `true` if removed, `false` if it did not exist |

The command runs as if the original author had sent the message in the same
channel. Tasks are persisted in the store and survive restarts. By default,
failed tasks are rescheduled after 30 seconds, for up to five attempts. The
scheduler claims each task atomically and releases orphaned tasks after five
minutes. `$schedule` requires a configured scheduler; use `scheduler: false`
to disable it.

`$schedule` and `$scheduleEvery` take a fourth argument for retry settings:
`$object[maxAttempts;3;retryDelayMs;10000;retryBackoff;2]`.
`$pauseSchedule[id]`, `$editSchedule[id;opções]`, and
`$resumeSchedule[id;duração?]` can change only tasks belonging to the same
author and server; `$unschedule` follows the same rule. `editSchedule` accepts
`command`, `input`, `due` (timestamp in ms), `interval` (ms or null to stop
recurrence), and the three retry fields. Running tasks cannot be changed.
`$schedules` includes `paused`, the author, and the current retry policy.

## Messages, members, and server tools

| Function | Behavior |
|---|---|
| `$dm[usuário;conteúdo]` | Sends a direct message and returns its ID |
| `$forward[destino;origem;mensagem]` | Forwards a message and returns the new ID |
| `$messages[canal;limite?;before?;after?;around?]` | Message history; use only one cursor |
| `$searchMessages[texto;canal?;limite?;cursor?;autor?]` | Page with `indexing`, `messages`, `total`, and `cursor` |
| `$searchMessagesAdvanced[opções]` | Searches with SDK filters and optional text, returning the same page format |
| `$pinnedMessagesPage[canal?;limite?;before?]` | Page ordered by pin time with `messages`, `pinnedAt`, `hasMore`, and `nextBefore` |
| `$reactionUsersPage[mensagem;emoji;limite?;após?;canal?]` | User IDs in `users`, plus `hasMore` and `nextAfter`; default limit 100 |
| `$searchMembers[nome;limite?;offset?]` | Page with members, total, hasMore, and indexing |
| `$nickname[usuário;apelido;motivo]` | Uses the same permission and hierarchy checks as `ctx.members`; an empty nickname removes it |
| `$editGuild[opções]` | Name, icon, banner, systemChannelID, afkChannelID, and afkTimeout |
| `$editThread[thread;opções]` | Name, archived, locked, autoArchiveDuration, slowmode, tags, and reason |
| `$joinThread[thread]`, `$leaveThread[thread]` | Makes the bot join or leave the thread |
| `$threadMember[thread;usuário?]` | A single member with flags, a timestamp, and mute status; defaults to the command author |
| `$searchThreads[canal;nome?;limite?;offset?]` | Up to 25 items, with indexing and pagination |
| `$invites`, `$vanity`, `$setVanity[código]` | Invites and vanity invite codes; an empty code removes the vanity code |
| `$cloneEmoji[id]`, `$cloneSticker[id]` | Clones an expression into the current server |
| `$fileBase64[base64;nome;descrição?]` | Attachment descriptor for sending multiple attachments |
| `$sendFileBase64[canal;base64;nome;conteúdo?]` | Sends decoded bytes |
| `$sendAttachments[canal;array;conteúdo?]` | Up to 10 URL or base64 attachments in one message |

Edit options are typed objects, for example
`$editThread[123;$object[locked;true;slowmode;5]]`. Both the command author and
the bot need `ManageGuild` to manage the server, invites, and vanity codes,
`ManageChannels` to edit threads, and `ManageExpressions` to clone expressions.
If a search is still indexing, the caller should retry it. The message search
cursor is the array from the previous page.

`searchMessagesAdvanced` takes an object with the filters `content`, `contents`,
`exactPhrases`, `channelID`, `channelIDs`, `excludeChannelIDs`, `authorID`,
`authorIDs`, `excludeAuthorIDs`, `authorType`, `excludeAuthorType`, `mentions`,
`excludeMentions`, `mentionEveryone`, `pinned`, `includeNsfw`, `has`,
`excludeHas`, `minID`, `maxID`, `sortBy`, `sortOrder`, `limit`, `page`, and
`cursor`. The server comes from the context. In a DM, a search without an
explicit channel uses the current channel. `page` starts at zero and cannot
be combined with `cursor`; `authorID` and `authorIDs` are also mutually
exclusive. `minID`/`maxID` bound message IDs, so you can restrict the time
range without converting IDs to numbers that may lose precision.

```text
$searchMessagesAdvanced[$object[pinned;true;authorType;$array[bot];has;$array[image];limit;10]]
```

Limits: up to 100 results per page, 100 IDs per filter, 20 strings or types
per filter, 10 cursor parts, and 32 KiB for the UTF-8-encoded options. Content,
phrases, and cursor parts can each have up to 2000 characters; other strings
can have up to 100. IDs are numeric strings of at most 20 digits.
`sortOrder` accepts `asc` or `desc`.

`pinnedMessagesPage` uses a default limit of 50 and allows limits from 1 to 100.
`before` is an ISO timestamp with a time zone, taken from `nextBefore` on the
previous page. Messages are ordered by when they were pinned, which may differ
from when they were created. `pinnedAt` corresponds to the messages in the same
order, and `nextBefore` is null when `hasMore` is false. `pinnedMessages` still
returns an array.

`reactionUsersPage` preserves `hasMore` and `nextAfter` from the SDK and
normalizes legacy array responses. The `após` cursor is a user ID, the limit
must be between 1 and 100, and `reactionUsers` still returns an array.

`threadMember` uses the author from the context if you omit the user. The
result includes `threadID`, `userID`, `joinedTimestamp`, `flags`, `muted`,
`muteEndTime`, and `muteWindow`; fields unknown to the SDK remain null.

```text
$sendAttachments[$channelID;$array[
  $attachment[https://example.com/a.png;a.png];
  $fileBase64[b2zDoQ==;ola.txt;Saudação]
];Arquivos]
```

Decoded bytes are limited to 10 MB in total. The runtime's output budget also
limits attachment descriptors and base64 data before sending.

## TTL, voice, and task history

```text
$setGuildVar[evento;aberto;60000]
$reply[Prazo restante: $ttlGuildVar[evento] ms]
```

`$expireGuildVar[evento;null]` removes the expiration; zero expires the value
immediately. The `Var` and `UserVar` variants follow the same rules.
`$dataTransaction` takes an array of up to 100 JSON operations to read, write,
delete, increment, and set or read TTLs atomically across multiple scopes.
An invalid operation or output that exceeds the budget rolls back the entire
transaction; see [STORAGE.md](../STORAGE.md). Asynchronous scripts do not run
inside store transactions.

`$modMoveMember[usuário;canal;motivo]`, `$modMuteMember[usuário;true;motivo]`,
and `$modDeafenMember[usuário;false;motivo]` use the same guards and case
handling as JS/TS. The versions without `mod` keep the authorization checks
but do not create a case; an empty destination in `moveMember` disconnects
the member. `$try` does not catch guard failures or partial failures.

The [generated reference](FUNCTIONS.md) covers listing threads with
`$activeThreads`/`$archivedThreads`, as well as link channels, notices,
profiles, and live counts. Live counts wait for the gateway and accept a
timeout; tests simulate the events without connecting.

`$scheduleHistory` and `$failedSchedules` look up runs for the current author
and server. `$retrySchedule[idDaExecução;duração?]` creates a new task for an
operational failure. Guard failures and completed or partially completed
moderation actions prevent a retry.

## Sets and formatting

| Function | Return value and limits |
|---|---|
| `$arrayUnion[array;outroArray]` | Array containing the union, with no duplicates |
| `$arrayIntersection[array;outroArray]` | Unique items from the first array that also appear in the second |
| `$arrayDifference[array;outroArray]` | Unique items from the first array that do not appear in the second |
| `$formatBytes[bytes;casas?;base?]` | String with a unit; 0–6 decimal places (default 2), base 1024 or 1000 |
| `$percent[parte;total;casas?]` | String with `%`; 0–6 decimal places (default 2), positive total |
| `$toBase[inteiroDecimal;base]` | String in base 2–36, using lowercase letters |
| `$fromBase[texto;base]` | Exact decimal string converted from base 2–36 |

All three set operations accept two arrays with up to **1000 items combined**.
They use deep equality, keep the first occurrence, and do not modify the input
arrays. Union processes the left array first, then the right. Intersection and
difference preserve the order of the first array. Key order does not
distinguish objects with the same contents; the number `1` and the string
`"1"` are distinct. `null` remains `null`, properties such as `__proto__`
remain ordinary data, and `0`/`-0` are distinct when the input preserves the
difference.

```text
$arrayUnion[$array[1;2;2;null];$array[2;3;null]]
$arrayIntersection[$array[1;2;2;null];$array[2;3;null]]
$arrayDifference[$array[1;2;2;null];$array[2;3;null]]
```

The typed results are `[1,2,null,3]`, `[2,null]`, and `[1]`. Pass arrays of
typed values, for example from `$array` or `$jsonDecode`, rather than raw JSON
text. For objects, the comparison also includes nested values:

```text
$arrayIntersection[$jsonDecode[[{"a":1,"b":[2]}]];$jsonDecode[[{"b":[2],"a":1}]]]
```

The result is an array containing the object from the first argument.
Comparisons never execute text as code or read inherited properties.

```text
$formatBytes[1536]
$formatBytes[1000000;0;1000]
$percent[1;3]
```

The results are the strings `1.5 KiB`, `1 MB`, and `33.33%`. Byte counts
must be non-negative integers in JavaScript's safe integer range. Base 1024
uses IEC units (`KiB`, `MiB`, etc.); base 1000 uses SI units (`kB`, `MB`, etc.).
Byte formatting drops trailing decimal zeros; percentages keep exactly the
requested number of decimal places. Both functions use a decimal point and
do not accept a locale. The part and total must be finite, the total must be
greater than zero, and the resulting percentage must be finite. Negative
percentages and percentages above 100 are allowed.

Base conversions do not use floating-point arithmetic for large integers:

```text
$toBase[255;16]
$fromBase[FF;16]
$fromBase[$toBase[90071992547409931234567890;36];36]
$jsonEncode[$fromBase[ff;16]]
```

The results are `ff`, `255`, `90071992547409931234567890`, and `"255"`. All
are **strings**, including the decimal result from `$fromBase`. The last
example uses JSON serialization to make the type explicit.

`$toBase` accepts a safe integer or a decimal string with an optional minus
sign and up to **1024 input digits**, with no spaces, prefixes, or exponential
notation. For example, `$toBase[$jsonDecode[42];2]` accepts the typed number
`42`, while `$toBase[$jsonDecode[9007199254740993];16]` rejects the number
because it is already outside the safe range. To preserve every digit, pass
the decimal text directly or get a string with `$jsonDecode["9007199254740993"]`.

`$fromBase` requires a string with up to **1024 input digits** and accepts
uppercase and lowercase letters and a minus sign. Each digit must be valid
in the specified base; prefixes are not interpreted specially. Exact
conversion can produce more than 1024 output digits, but the result is still
subject to the runtime's output budget. A long result from `$toBase` may
exceed the input limit when passed to `$fromBase`. Negative zero is normalized
to `"0"`.

## HTTP

```text
$let[resposta;$httpJson[GET;https://api.exemplo.com/itens]]
$reply[Total: $arrayLength[$prop[$get[resposta];itens]]]
```

`$http[método;url;corpo?;cabeçalhos?]` returns the response body as text.
`$httpJson` decodes JSON, sets `Content-Type: application/json` when the
request has a body, and returns `null` for an empty response. Headers use the
form `Nome: valor`, separated by commas or line breaks.

By default, the client blocks loopback, private networks, and metadata
addresses, including after redirects. It also enforces a timeout, a byte
limit, and an optional host allowlist. Configure these options in
`new HttpService({ ... })`; see [API](../API.md). Use `http: false` to remove
the service from the context.

## Diagnostics and limits

Scripts are parsed before commands are registered. Unknown functions, wrong
argument counts, and incomplete delimiters produce errors with the file, line,
and column. The runtime wraps failures with the call site and preserves the
cause for the handler. The editor also flags these issues as you type and can
read plugin metadata in JSON, as described in [EDITOR.md](../EDITOR.md).
Canceling HTTP requests or collectors in the context interrupts the wait and
is not caught by `$try`. Users receive a generic error for internal
failures; guards use their own messages. See [STORAGE.md](../STORAGE.md) for
the limits and trust model.

## SDK values

See [SDK values in function mode](SDK-VALUES.md) for instance URLs, exact
bitfields, local collections, and redacted errors.
