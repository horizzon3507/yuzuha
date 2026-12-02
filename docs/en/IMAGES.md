# Images and streamed attachments

The `yuzuha/images` module is optional and separate from both the runtime and the
library root. It uses the `sharp` package you install. Importing the Yuzuha root
does not load the image library or start any processes.

## Installation and transformation

```sh
npm install yuzuha@0.2.0 sharp@^0.35.5
```

```ts
import { transformImage } from 'yuzuha/images';

const result = await transformImage(bytes, {
  format: 'webp',
  width: 512,
  height: 512,
  fit: 'inside',
  grayscale: false,
  quality: 85,
}, { signal: ctx.signal, timeoutMs: 5000 });

await ctx.resources.messages.sendBytes(ctx.message.channelID, [{
  name: 'yuzuha.webp',
  data: result.data,
}]);
```

Pass `bytes` as a `Uint8Array` from a trusted source or obtained through the HTTP
service under the command's policy. The module does not open file paths or
download data from strings. It returns `data`, `format`, `width`, and `height`.
You are responsible for authorizing the send and choosing the channel.

Supported inputs are static PNG, JPEG, and WebP images. Output can be `png`
(default), `jpeg`, or `webp`. SVG, PDF, GIF, arbitrary files, and animated images
are rejected. `rotate` accepts 0, 90, 180, or 270 degrees. `grayscale` is a
boolean. `quality` ranges from 1 to 100 and defaults to 80 for JPEG/WebP. PNG
uses compression without palette reduction. The output strips metadata and does
not automatically apply EXIF orientation. To rotate the image, specify `rotate`.

## Dimensions and limits

`width` and `height` accept integers from 1 to 4096; specify either or both.
`fit` accepts `inside` (default), `contain`, or `cover`. The transformation does
not upscale smaller images; `contain` may pad the requested canvas. Input is
limited to 16777216 pixels, and each input and output is limited to 10 MB.

Canvas also renders in a child process. Sharp and Canvas share two child process
slots per bot process, with no implicit queue. Sharp's default timeout is
5000 ms. It accepts 10–30000 ms and covers startup, transformation, and shutdown.
Cancellation or a timeout terminates the child process, including native
processing, and releases the slot once the process has closed. The input is
copied, never transferred or modified.

Each child process uses one processing thread, disables the Sharp cache, and
caps the JS heap at 128 MB. The decoder's native memory use is bounded indirectly
by byte, pixel, and concurrency limits, with no hard RSS cap. This API transforms
images; it does not compose scenes or provide text, fonts, or filesystem access.

## Errors

- `IMAGE_DEPENDENCY`: Sharp is missing or has no compatible binary; install it in the bot.
- `IMAGE_INPUT`: empty or oversized input, or a disallowed format.
- `IMAGE_OPTIONS`: invalid dimensions, format, rotation, quality, or timeout.
- `IMAGE_PROCESS`: the decoder rejected corrupt data or too many pixels, or the
  process failed for another reason. The module does not retry the transformation.
- `EXECUTION_LIMIT`: the timeout, concurrency limit, or output size limit was exceeded.
- `EXECUTION_ABORTED`: the signal was aborted.

Because Sharp is an optional peer dependency, the rest of Yuzuha works without
it. To compose cards with text, avatars, fonts, gradients, badges, or bars, use
[`yuzuha/canvas`](CANVAS.md), or `yuzuha/canvas/card` for the builder. Canvas has
its own optional peer dependency. Sharp transforms an existing image; Canvas
composes a new scene. They share a limit of two concurrent processes.
Check the [Sharp installation guide](https://sharp.pixelplumbing.com/install/)
and the [Sharp output API](https://sharp.pixelplumbing.com/api-output/) to see
whether the installed version's binaries support your OS and architecture.

## Streamed attachment input

```ts
const response = await ctx.http.stream({
  method: 'GET', url: 'https://api.yuzuha.example/export',
});
await ctx.sendStream(response.body, {
  name: 'exportacao.bin',
  content: 'Exportação do Yuzuha',
  maxBytes: 2_000_000,
  timeoutMs: 5000,
});
```

`sendStream` accepts `ReadableStream<Uint8Array>` and returns the message ID.
The optional third argument selects the channel (default: the current channel).
The method validates the name and options before acquiring the reader. It copies
the chunks (up to 10000) and limits the total to `maxBytes` (1–10000000, default
10000000). The read timeout ranges from 1 to 30000 ms (default 5000). A failure,
overflow, timeout, or cancellation discards the content without sending partial
attachments, and the reader is canceled and released.

Reading uses backpressure but buffers the bytes before calling `sendBytes`. SDK
3.4.0 accepts Blob/ArrayBuffer/Uint8Array/URL but has no ReadableStream upload
contract, so it does not stream multipart data over the network. Memory usage
grows with the number of bytes read, and the final buffer requires another copy.
The timeout covers the read, not the SDK upload. Once the send starts, the
method waits for the transport to confirm or fail; cancellation cannot undo a
message that has already been sent. `ATTACHMENT_TIMEOUT` indicates a read
timeout, and `EXECUTION_LIMIT` indicates too many bytes or chunks.


## CDN URLs

`cdn`/`ctx.cdn` (`avatar`, `banner`, `guildIcon`, `guildBanner`,
`guildSplash`, `memberAvatar`, `memberBanner`, `emoji`, `sticker`,
`asset(url, { size?, format? })`) builds URLs without relying on the client.
`a_*` hashes produce `.gif` URLs. `users.bannerURL` resolves the banner through
the profile endpoint. Set the base URL with `YuzuhaOptions.cdn.mediaBase`.
