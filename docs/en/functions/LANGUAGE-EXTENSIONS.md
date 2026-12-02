# Loops and data operations

These features were added in 0.1.7. They share the command's runtime, context,
and execution budget and do not execute JavaScript found in data.

## While loops and loop control

`$while[condition;body;...]` reevaluates the condition before each iteration.
In addition to the limits on calls, output, depth, and execution time, it has
a limit of 1000 iterations. `$loopIndex` starts at zero and is available in
the condition.

```text
$let[n;0]
$while[$ne[$get[n];4];
  $let[n;$math[$get[n];+;1]];
  $if[$eq[$get[n];2];$continue];
  $reply[Passo $get[n]]
]
```

The command replies on steps 1, 3, and 4. `$break` exits the innermost loop;
`$continue` skips to the next iteration. Both work in `$repeat` and `$forEach`
and propagate through `$try`. Calls to either are rejected inside array
callbacks and while conditions. The outer loop's state is restored even on
error, cancellation, or partial moderation failure.

The return value concatenates the results of body arguments that completed
normally. An interrupted argument does not return partial text. Completed side
effects, such as replies already sent, are not undone.

## Array comparators

`$arraySortWith[array;comparator]` evaluates the expression with `$sortLeft`
and `$sortRight`. The result must be a finite number: a negative value puts
the left item first, zero preserves their order, and a positive value puts
the right item first.

```text
$reply[$jsonEncode[$arraySortWith[$array[3;1;2];$math[$sortLeft;-;$sortRight]]]]
```

Reply: `[1,2,3]`. The sort is stable, does not mutate the original array,
and supports up to 1000 items and 10000 comparisons. The runtime call budget
also applies: complex comparators can exhaust it before reaching that limit.
Nested comparators restore their operands. Guard rejections and partial
failures propagate through `$try`.

## Regex limits

- `$regexTest[text;pattern;flags?;timeoutMs?]` returns a boolean.
- `$regexMatch[text;pattern;flags?;timeoutMs?]` returns matches with
  `value`, `index`, `captures`, and `groups`. Missing captures are null.
- `$regexReplace[text;pattern;replacement;flags?;timeoutMs?]` returns text.

```text
$reply[$regexReplace[Yuzuha 17;Yuzuha (.+);Versão $1;;2000]]
```

Reply: `Versão 17`. The replacement supports JavaScript RegExp capture
references, including `$1`, `$<name>`, `$&`, and `$$`. These values are not
interpreted as Yuzuha functions. Escape script delimiters in the pattern:
`\[` and `\]` represent the brackets of a regex character class.

Flags: `g`, `i`, `m`, `s`, and `u`, without duplicates. Without `g`, match and
replace use only the first match. Indices are UTF-16 offsets. With `u`, matching
advances by one code point after an empty match.

Each operation runs in a worker, with up to four workers running at once.
The default timeout is 500 ms, including startup, and can be set from 10 to
2000 ms. The worker exits when the operation finishes, is canceled, or exceeds
the timeout. Heavy backtracking does not block the bot's thread; the worker
does not execute JavaScript supplied by the script.

Limits: 100000 characters of input text, 512 characters in the pattern, 1000
characters in the replacement, 1000 matches, and 100000 characters of output.
The runtime may impose lower limits. `$try` does not catch timeouts,
cancellations, or output limit violations. Invalid patterns and flags are
operational errors that can be caught.

## Exact decimals

`$decimal[a;operator;b;places?]` accepts `+`, `-`, `*`, `/`, and `%`. Values are
decimal strings that use a period as the decimal separator, without an exponent
and with up to 1000 digits. The calculation uses BigInt within that budget,
without converting operands to Number.

```text
$reply[$decimal[0.1;+;0.2]]
$reply[$decimal[9007199254740993;+;1]]
$reply[$decimal[2;/;3;2]]
```

Replies: `0.3`, `9007199254740994`, and `0.67`. Division uses 18 decimal places
by default. When you specify a number of places, the result is rounded, with
ties rounded away from zero. Trailing zeros and negative zero are normalized.
The result respects the 1000-digit limit; division by zero is rejected.

`$decimalCompare[a;b]` returns -1, 0, or 1. `$decimalRound[value;places]` rounds
using the same rule. The JS/TS API exports `decimal`, `decimalCompare`, and
`decimalRound` from `yuzuha` with equivalent contracts.

## Server resources

`$guildFeatures` copies the current server's feature array. `$leaveGuild`
requests that the bot leave the server, but only if the author owns it.
The JS/TS equivalents are `ctx.guildFeatures()` and `ctx.leaveGuild()`.

Both reject DMs, and a bot that owns the server cannot leave. Custom resources
can omit the new capabilities without breaking existing contracts; the helpers
return `NATIVE_UNAVAILABLE` if the capability is not provided. Network failures
propagate without an automatic retry.
