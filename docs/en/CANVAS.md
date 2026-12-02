# Canvas for cards

`yuzuha/canvas` is the in-process drawing API for trusted code. It mirrors
`@napi-rs/canvas`, including `createCanvas`, `loadImage`, `GlobalFonts`, `Path2D`,
`ImageData`, `DOMMatrix`, and the package's other exports.
`yuzuha/canvas/card` provides the card builder for text, images, shapes, badges,
and bars, with rendering in a child process. Use Canvas to compose a new image.
To transform an existing image with Sharp, use [`yuzuha/images`](IMAGES.md).

## Installation

The backend is an optional peer dependency. Install it only in bots that render with Canvas:

```sh
npm install yuzuha@0.9.0 @napi-rs/canvas@^1.0.13
```

You can still import `yuzuha`, `yuzuha/functions`, and `yuzuha/canvas/card`
without the peer dependency. Creating a bot or a `CanvasBuilder` does not load
Skia or start a process. `import 'yuzuha/canvas'` attempts to load the peer
dependency. Without a compatible version, the exported functions and classes
fail with `CANVAS_DEPENDENCY` and tell you what to install. The child process
loads the builder's renderer only when `render()` starts. Canvas does not depend
on Sharp.

## In-process napi API

`yuzuha/canvas` exposes the same exports as `@napi-rs/canvas` for drawing
directly in trusted bot code:

```ts
import { createCanvas, loadImage, registerFonts } from 'yuzuha/canvas';

registerFonts('./assets/fonts');
const canvas = createCanvas(640, 240);
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#101722';
ctx.fillRect(0, 0, 640, 240);
ctx.font = '700 52px Inter';
ctx.fillStyle = '#f2f4f5';
ctx.fillText('Perfil demonstrativo', 32, 120);
const avatar = await loadImage('https://exemplo.dev/avatar.png');
ctx.drawImage(avatar, 24, 56, 128, 128);
const png = await canvas.encode('png');
```

`createCanvas` validates dimensions against `CANVAS_LIMITS` (4096 px per axis,
16.777.216 pixels) with `CANVAS_OPTIONS` before creating the canvas. Like the
original, `loadImage` accepts `Buffer`, `Uint8Array`, paths, data URLs, and
images. `http(s)` URLs are downloaded through `HttpService`, with a private
network guard, a byte limit, and cancellation. The downloaded data is checked
to ensure it is a static PNG, JPEG, or WebP before decoding. The options accept
`http`, `signal`, and `timeoutMs`.
`registerFonts(dir)` registers each `.ttf`, `.otf`, `.woff`, and `.woff2` file in
the directory through `GlobalFonts` and returns the count, or 0 if the directory
does not exist.

In a command or event context, `ctx.canvas.send(canvas)` encodes and sends a
napi canvas as an attachment, using the same `name`, `channelID`, `content`,
`description`, `format`, and `quality` options as the builder.
`ctx.canvas.loadImage(source)` is the wrapper above, already bound to `ctx.http`
and the context's cancellation signal:

```ts
const canvas = createCanvas(320, 120);
const context = canvas.getContext('2d');
context.fillStyle = '#111923'; context.fillRect(0, 0, 320, 120);
context.fillStyle = '#ffffff'; context.font = '700 32px Inter';
context.fillText(`Olá, ${ctx.authorName}`, 16, 64);
await ctx.canvas.send(canvas, { name: 'cartao.png' });
```

This path runs Skia directly in the process without isolation; reserve it for
trusted bot code. Function mode (`$canvas*`) and the `yuzuha/canvas/card` builder
still render in a child process with a timeout, limits, and a process budget.

## Building a card with the native API

In JS/TS commands, `ctx.canvas` uses the context's cancellation signal, HTTP
limits, and transport. `send()` does not read `ctx.message`, so it also works
in events without a message:

```ts
const author = await ctx.resources.users.user(ctx.authorID);
const card = ctx.canvas.create(1000, 340, { scale: 2, background: '#101722' });
if (author.avatarURL) card.avatar(author.avatarURL, { x: 44, y: 92, size: 156 });
card.text(ctx.authorName, {
    x: 230, y: 68, maxWidth: 710,
    fontSize: 52, minFontSize: 34, weight: 700,
  })
  .badges([
    { text: 'Contributor', selected: true },
    { text: 'TypeScript' },
    { text: 'Community helper' },
  ], { x: 230, y: 178, maxWidth: 710 });

await ctx.canvas.send(card, { name: 'perfil.png' });
```

`send()` sends through `resources.messages.sendBytes` and returns the message ID.
The default channel is `ctx.channelID`; pass `channelID` when the event has no
channel. The method also accepts `content`, `description`, `format`, `quality`,
`matte`, and `timeoutMs`. The message is sent only after rendering finishes and
the cancellation signal is checked again.

Use `bot.contextEvent` for events with context. The callback receives an
`EventContext`; events such as `guildMemberAdd` do not require a message:

```ts
bot.contextEvent({
  event: 'guildMemberAdd',
  channelID: '1234567890',
  run: async ctx => {
    const card = ctx.canvas.create(980, 300, { background: '#111923' })
      .text(`Bem-vindo, ${ctx.authorName}!`, { x: 32, y: 32, maxWidth: 900 });
    await ctx.canvas.send(card, { name: 'boas-vindas.png' });
  },
});
```

## Standalone use

`createCard()` from `yuzuha/canvas/card` creates the same builder without a bot
context. In 0.3.0, the old `createCanvas()` from `yuzuha/canvas` became the napi
API; migrate to `createCard`:

```ts
import { createCard } from 'yuzuha/canvas/card';
import { readFile, writeFile } from 'node:fs/promises';

const avatar = new Uint8Array(await readFile('./avatar.png'));
const image = await createCard(640, 240, { scale: 2, background: '#101722' })
  .avatar(avatar, { x: 24, y: 56, size: 128 })
  .text('Perfil demonstrativo', { x: 184, y: 64, maxWidth: 420, fontSize: 36, weight: 700 })
  .render();
await writeFile('./perfil.png', image.data);
```

To fetch remote fonts or images in standalone mode, pass `http` and optionally
`signal`, `assets`, `fonts`, and `timeoutMs` in the `createCard` options.
Without `http`, remote sources are rejected. Paths, `file:`, and data URLs are
not accepted.

## Builder

All composition calls return the builder itself. Call order determines layering.
Coordinates use logical units; `scale` changes only the physical resolution,
with a scale factor from 1 to 4.

| Method | Use |
|---|---|
| `font(family, source, { weight? })` | Registers a TTF/OTF font for the scene at weight 400 or 700. |
| `rect(options)` | Rectangle with fill, border, and corner radius. |
| `circle(options)` | Circle defined by its center `x/y` and `radius`. |
| `line(options)` | Line segment with thickness, color, and cap style. |
| `image(source, options)` | Image in a box with fitting and cropping. |
| `avatar(source, options)` | Square image clipped to a circle, with an optional border. |
| `text(value, options)` | Text with wrapping, shrinking, and overflow handling. |
| `badges(items, options)` | Row of badges sized to their labels, with a `+N` counter. |
| `progress(options)` | Progress bar clamped between zero and `max`. |
| `render(options?)` | Returns `Promise<CanvasResult>`. |

Rectangles and images use the upper-left corner as their origin. Circles use the
center. `opacity` ranges from 0 to 1. Each operation restores the drawing
context's internal state. Shadows use `{ color, blur, offsetX, offsetY }`.
Hexadecimal colors and `rgb()`/`rgba()` are accepted; unrecognized CSS colors are
rejected.

Fills accept a color or a linear or radial gradient. Gradients use logical
coordinates and 2 to 16 stops with increasing offsets between 0 and 1.
Rectangles, circles, lines, images, and text validate colors and dimensions
before starting the worker.

Images accept `fit: 'cover' | 'contain' | 'stretch'`, with `cover` as the default.
`cropX` and `cropY` adjust the crop anchor between 0 and 1; the default is the
center. `clip` accepts `rect`, `rounded`, or `circle`. `contain` leaves unused
areas transparent. Avatars always use circular clipping and `cover`.

Text defaults to Inter, weight 400, 24 px, white, and left alignment.
`x/y` set the start of the box and `maxWidth` sets its horizontal limit. If
omitted, the box uses the card's remaining width. `wrap` accepts `none` or
`word`. By default, `maxLines` is 1, `lineHeight` is 1.2, and `overflow` is
`ellipsis`. `minFontSize` lets the text shrink to fit. Wrapping and ellipses
preserve Unicode grapheme clusters, including accents and combining sequences.
A custom font adds the glyphs it contains; support for every language or emoji
is not guaranteed.

Badges preserve their order, measure their labels, respect `maxWidth`, and reserve
room for the `+N` counter. Mark an item with `selected` to highlight it.
`progress` requires `max > 0` and clamps out-of-range values to the endpoints.

## Fonts and assets

Inter 4.1 Regular and Bold are provided unmodified in `assets/canvas/`, alongside
the SIL OFL 1.1 license and source information. The worker does not rely on fonts
installed on the system. Custom font families can come from a `Uint8Array`, an
`asset:nome` reference, or an HTTP/HTTPS URL.

Trusted configuration code can load local files and register their bytes with
the bot:

```ts
import { readFile } from 'node:fs/promises';
import { Yuzuha } from 'yuzuha';

const bot = new Yuzuha({
  canvas: {
    assets: { avatar: new Uint8Array(await readFile('./assets/avatar.png')) },
    fonts: {
      Marca: {
        regular: new Uint8Array(await readFile('./assets/Marca-Regular.ttf')),
        bold: new Uint8Array(await readFile('./assets/Marca-Bold.ttf')),
      },
    },
  },
});
```

Scripts can use `asset:avatar` but do not receive paths, bytes, base64, Skia
objects, or filesystem access. Remote assets and fonts go through
`ctx.http.requestBytes` and respect the HTTP service's allowed hosts, redirects,
HTTP status, cancellation, and byte limits. The HTTP default is 1 MB. For larger
responses, configure `new HttpService({ maxBytes: 10_000_000 })` on the bot;
Canvas does not raise the limit. Each URL is downloaded once per render, with
no caching between scenes.

An unregistered custom family raises `CANVAS_INPUT`. If only the regular font
file is available, weight 700 reuses it. A scene can use up to eight custom font
files.

## Formats and snapshots

PNG is the default and preserves transparency. JPEG and WebP accept `quality`
from 1 to 100 (default 85); specifying `quality` for PNG raises `CANVAS_OPTIONS`.
JPEG composites transparent areas against `matte`, which defaults to white.
The result contains isolated bytes in a `Uint8Array`, the format, and the
physical width and height.

If the name is omitted, the attachment uses `canvas.png`, `canvas.jpg`, or
`canvas.webp`. Names without an extension receive the matching extension; any
supplied extension must match the format. Options and bytes are copied when
passed to the builder. `render()` captures the scene before the first `await`;
subsequent changes affect future renders.

## Function mode

Function mode provides 12 functions in the `canvas` category, bringing the
catalog to 322 functions in 0.1.9. All of them return an empty string, including
`$canvasSend`, to prevent an automatic reply in addition to the attachment.
IDs are unique within each execution, accept 1 to 64 letters, numbers, `_`, or
`-`, and can be reused after `$canvasDispose`. Sending does not dispose of the
builder; each send attempt is explicit.

```text
$canvasCreate[perfil;1000;340;$object[scale;2;background;#101722]]
$canvasText[perfil;$username;48;48;$object[maxWidth;904;fontSize;50;minFontSize;28;weight;700]]
$canvasProgress[perfil;48;220;400;14;75;100;$object[fill;#70d8bc;background;#202938]]
$canvasSend[perfil;$object[name;perfil.png]]
```

| Function | Signature |
|---|---|
| `$canvasCreate` | `[id;largura;altura;opções?]` |
| `$canvasFont` | `[id;família;fonte;opções?]` |
| `$canvasRect` | `[id;x;y;largura;altura;opções?]` |
| `$canvasCircle` | `[id;x;y;raio;opções?]` |
| `$canvasLine` | `[id;x1;y1;x2;y2;opções?]` |
| `$canvasImage` | `[id;fonte;x;y;largura;altura;opções?]` |
| `$canvasAvatar` | `[id;fonte;x;y;tamanho;opções?]` |
| `$canvasText` | `[id;texto;x;y;opções?]` |
| `$canvasBadges` | `[id;itens;x;y;larguraMáxima;opções?]` |
| `$canvasProgress` | `[id;x;y;largura;altura;valor;máximo;opções?]` |
| `$canvasSend` | `[id;opções?]` |
| `$canvasDispose` | `[id]` |

Options are objects and arrays created with the existing language functions.
Each `Evaluator` keeps its own private map outside `ctx.vars` and clears it in
`finally`, including on `$stop`, failure, or cancellation. Two executions can
use the same ID without sharing canvases. Text returned from user data is not
re-evaluated as code.

## Limits, processes, and errors

| Resource | Initial limit |
|---|---:|
| Physical output per axis | 4096 pixels |
| Output or input pixels | 16.777.216 |
| Input per axis | 8192 pixels |
| Operations per scene, including badge items | 512 |
| Distinct images per scene | 64 |
| Custom fonts per scene | 8 files |
| Bytes per image or font | 10 MB |
| Assets and fonts per scene | 20 MB |
| Text per operation / scene | 4096 / 32.768 characters |
| Badges per call | 32 |
| Encoded output | 10 MB |
| Default / configurable timeout | 5000 / 10–30.000 ms |
| Per script execution | 4 active canvases and 4 send attempts |

Static PNG, JPEG, and WebP inputs are checked for signature, structure, and
dimensions before decoding. GIF, SVG, truncated data, and animated images are
rejected. Dimensions are checked again after decoding. The timeout covers
assets, startup, drawing, encoding, and shutdown. Cancellation and timeouts
terminate the child process. Canvas and Sharp share two process slots, with no
implicit queue. The child process's JS heap is limited, but that does not cap
the RSS of native memory.

- `CANVAS_OPTIONS`: invalid options, formats, colors, or dimensions.
- `CANVAS_INPUT`: invalid image or font, or an unregistered family.
- `CANVAS_ASSET`: missing alias, unsuccessful HTTP response, or remote source without an HTTP service.
- `CANVAS_STATE`: duplicate or missing ID, or a builder from another context.
- `CANVAS_DEPENDENCY`: missing or incompatible peer dependency.
- `CANVAS_PROCESS`: worker, decoding, or encoding failure.
- `EXECUTION_LIMIT`: quota, concurrency, time, or size limit exceeded.
- `EXECUTION_ABORTED`: the context was canceled.

Use `$try` to catch ordinary option, asset, and state failures and apply an
explicit fallback. Guards, limits, and cancellation are not caught by `$try`.
Renders and sends are never retried automatically.

## Offline examples

The examples use a local fixture and sample data. They cover a profile card,
a welcome card for a message-less event, and a ranking with ten names and bars:

```sh
npm run examples:canvas
```

The JS/TS sources, scripts, and exported PNGs are in
[`examples/canvas`](../../examples/canvas). The examples use the real renderer
without logging in or making network requests.
