# Function mode: write your first script

Function mode is an optional way to write command bodies using
`$function[arguments]`. The bot, context, and authorization rules are still
Yuzuha's. Native JS/TS remains the primary way to use the library.

## Register a command

Save this file in the configured commands directory:

```ts
import { script } from 'yuzuha/functions';

export default script({
  name: 'eco',
  description: 'Repete o texto recebido.',
  code: '$reply[$message]',
});
```

Validate the configuration with `yuzuha check`. Registering a command with
`code` loads the built-ins on demand. You can use this file alongside
`defineCommand` commands that use a `run` handler.

## Read the syntax

In `$reply[$message]`, the runtime resolves `$message` and passes its result to
`$reply` as an argument. A semicolon (`;`) separates arguments, while `[` and
`]` delimit a call. A line break does not separate arguments, and quotation
marks have no special meaning to the parser.

This example sets and reads a local variable:

```text
$let[nome;Ana]
$reply[Olá, $get[name]!]
```

`$let` sets the variable without producing text. `$get` retrieves the value.
These variables disappear when execution ends; they are not persisted.

## Incoming data does not execute

If someone sends `!eco $ban[123;reason]`, the value received by `$message`
remains text. The runtime does not recompile it or ban anyone.

JS functions registered by plugins are trusted code. Scripts do not support
embedded JavaScript, `eval`, or arbitrary access to the process.

## Preserve typed values

```text
$let[numeros;$array[1;2;3]]
$reply[$jsonEncode[$get[numeros]]]
```

A standalone expression can return an array, object, number, or boolean.
When interpolated into text, the value is converted to a string. Use
`$jsonEncode` when you need an explicit JSON representation.

Top-level literal text may be sent as an automatic reply. Use `$reply` to
control what gets sent.

## Only the selected branch runs

```text
$if[$eq[$message;oi];$reply[Olá!];$reply[Envie oi.]]
```

Only the selected branch runs. The syntax is a `$if` call with two or three
arguments, without `$endif` or `$else` blocks. To compare arbitrary data, prefer
`$eq` and `$ne` over text conditions with infix operators.

## Handle errors without hiding authorization failures

`$try[operation;fallback]` handles operational failures. Guard rejections,
execution limits, cancellation, and partial moderation failures propagate
through `$try`. The fallback cannot resume a command that failed authorization.

The entire script shares the same limits on calls, depth, output, and
execution time.

## Find a function

Use the CLI search:

```sh
yuzuha functions --search mensagem
yuzuha functions --search reply --category messages
yuzuha functions --search '$arrayMap' --json
```

The search is case-insensitive and matches names, aliases, and descriptions.
In the documentation, the Functions section groups the catalog by category
and provides a page for each signature. Aliases do not increase the count of
canonical functions.

See the [syntax and evaluation rules](../functions/LANGUAGE.md),
[complete function catalog](../functions/FUNCTIONS.md), and
[script events](../EVENTS.md).
