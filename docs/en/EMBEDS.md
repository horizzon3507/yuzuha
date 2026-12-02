# Embeds and messages

Reference for sending and reading embeds, message options, and the limits Yuzuha
enforces. The native API (`ctx.reply`, `ctx.send`, `ctx.edit`) and function mode
(`$reply`, `$sendMessage`, `$editMessage`) follow the same rules.

The limits follow `EmbedBuilder` in `@fluxerjs/core` 3.4.0. Rules not documented
by the SDK or confirmed by the server are marked below. Only live validation on
a test server can confirm those rules.

## Embed model

| Field | Type | Limit | Notes |
|---|---|---|---|
| `url` | HTTP(S) URL | — | Makes the title clickable. |
| `title` | string | 256 | |
| `description` | string | 4096 | |
| `color` | number, `#RRGGBB`, `r,g,b`, or name | 0 to 0xFFFFFF | Names: `black`, `white`, `gray`, `red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `purple`, `pink`. |
| `timestamp` | ISO-8601 with time zone | — | Example: `2026-01-20T21:30:00Z`. In function mode, `$embedTimestamp[agora]` uses the current time. |
| `author` | `{ name, url?, iconURL? }` | name: 256 | `url` and `iconURL` must be HTTP(S) URLs. |
| `fields` | `[{ name, value, inline? }]` | 25 fields; name: 256; value: 1024 | Empty values are allowed only in `inline` fields. |
| `footer` | `{ text, iconURL? }` | text: 2048 | A footer without text is an error. |
| `image` | `{ url, description? }` | `description` (alt text): 1024 | |
| `thumbnail` | `{ url, description? }` | `description` (alt text): 1024 | |

The total limit is **6000 characters** per embed, including the title, description,
author name, footer text, and the name and value of each field. A message can
contain **10 embeds**.

### When an embed is accepted

An embed must contain at least some text (a title, description, field, or footer),
an image, a thumbnail, an author, or a URL. An empty embed raises `EMBED_EMPTY`.

> The rule that an author or URL alone is enough follows the proposal in the plan.
> The SDK does not enforce it, and it was not checked against a live server.
> Confirm it on a test server before relying on it.

## Script functions

These are all `$` functions with explicit arity. `$embed` combines the parts.

| Function | Returns | Use |
|---|---|---|
| `$embed[parte;...]` | embed | Combines parts and validates the result. |
| `$title`, `$description`, `$footer` | part | Text. |
| `$url[url]` | part | Title link. |
| `$embedTimestamp[iso\|agora]` | part | Embed timestamp. |
| `$author[nome;url?;iconURL?]` | part | Author. |
| `$footerIcon[iconURL]` | part | Footer icon; use after `$footer`. |
| `$image[url]`, `$thumbnail[url]` | part | Image and thumbnail. |
| `$imageAlt[texto]`, `$thumbnailAlt[texto]` | part | Alternative text; combine with `$image` and `$thumbnail`. |
| `$color[cor]` | part | Color, as described in the table above. |
| `$field[nome;valor;inline?]` | part | A single field. |
| `$fields[array]` | part | Multiple fields: `$array[nome;valor;true]` or `{name, value, inline}` objects. |
| `$addField[embed;nome;valor;inline?]` | embed | A copy with the field appended. |
| `$removeField[embed;índice]` | embed | A copy without the field at the given index (starting at 0). |
| `$editField[embed;índice;nome;valor;inline?]` | embed | A copy with the field replaced; if `inline` is omitted, keeps its previous value. |
| `$embedFromObject[objeto\|json]` | embed | Builds an embed from an object or JSON using the same rules. |
| `$embeds[embed;...]` | list | A list of up to 10 embeds to send. |
| `$addEmbed[lista;embed]` | list | A new list with the embed appended. |
| `$messageOptions[tts?;stickerIds?;flags?]` | options | Options to merge into a payload using `$jsonMerge`. |

These functions copy and validate the embed on each call, leaving the original unchanged.

## Sending messages with an object

`$reply`, `$sendMessage`, and `$editMessage` accept text, an embed, a list of
embeds (`$embeds`), or a message object. The object accepts only these keys:

| Key | Type | Rule |
|---|---|---|
| `content` | string | Up to 2000 characters. Optional when embeds are present. |
| `embeds` | embed or list | Up to 10 embeds. |
| `tts` | boolean | The author must have `SendTtsMessages`. |
| `stickerIds` | list | Up to 3 numeric IDs. Yuzuha chose this limit of 3; it has not been verified on the server. |
| `flags` | integer | From 0 to 2³¹−1. |
| `allowedMentions` | object | See [Mentions](#menções). |

An unknown key raises `MESSAGE_KEY`. An object with neither content nor embeds
also fails validation.

```text
$sendMessage[200;$jsonMerge[$object[embeds;$array[$embed[$title[Oi]]]];$messageOptions[false;;4]]]
```

When editing a message, `tts` and `stickerIds` are discarded because Fluxer does not accept them in edits.

## Menções

By default, messages do not mention anyone or ping the author of the message
being replied to. Yuzuha only changes this default when explicitly requested.

- `parse`, `users`, `roles`, and `repliedUser: true` loosen the default restrictions.
  The command **author** must have the `MentionEveryone` permission to do this.
  Without it, the script fails with `GuardError`.
- `users` and `roles` accept up to 100 numeric IDs.
- `parse: []` and `repliedUser: false` do not loosen the restrictions and require no permission.

The native API passes `allowedMentions` through as written. Native code already
runs with the bot's authority, so only function mode checks the author's
permissions.

## Reading embeds

`$fetchMessage` and `$messages` return normalized `embeds` in camelCase. In
addition to the fields accepted when sending, they include `type`, `provider`,
`video`, `audio`, `nsfw`, `children`, `html`, `htmlWidth`, and `htmlHeight`. These
fields are read-only: `$embedFromObject` discards them when resending an embed.

```text
$embedFromObject[$jsonGet[$fetchMessage[200;123;embeds];0]]
```

## Native API

```ts
import { embed, defineCommand } from 'yuzuha';

const resumo = embed({ title: 'Resumo', fields: [{ name: 'Mensagens', value: '1.204', inline: true }] });

bot.command(defineCommand({
  name: 'resumo',
  async run(ctx) {
    await ctx.reply({ embeds: [resumo] });
  },
}));
```

`embed()` validates the embed and returns a copy. For the SDK's full builder,
use `EmbedBuilder` from `yuzuha/sdk`.

## Example

[examples/embeds/complete-embed.ts](../../examples/embeds/complete-embed.ts)
uses the native API to build an embed with an author, a link, a timestamp, fields,
an image with alt text, and a footer with an icon.
[complete-embed-functions.ts](../../examples/embeds/complete-embed-functions.ts)
builds the same embed in function mode. Both run with `MockTransport` without
logging in:

```sh
npx tsx examples/embeds/complete-embed.ts
npx tsx examples/embeds/complete-embed-functions.ts
```

Both outputs have the same content. The order of the keys depends on the order
in which the embed was assembled.

## Limitations

- Yuzuha sets the limits for alt text, sticker count, and mention ID count. The
  SDK does not specify them.
- Attachments inside embeds (`attachment://`) are not supported. Use `files` or `$sendFiles`.
- Offline checks do not verify live behavior. Test on a test server before publishing.
