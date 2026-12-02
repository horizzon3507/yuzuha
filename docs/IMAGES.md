# Imagens e anexos por stream

O módulo `yuzuha/images` é opcional e separado do runtime e da raiz da biblioteca.
Ele usa o `sharp` que você instala; importar a raiz do Yuzuha não carrega
a biblioteca de imagens nem inicia processos.

## Instalação e transformação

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

Passe `bytes` como um `Uint8Array` obtido de uma fonte confiável ou pelo
serviço HTTP sujeito à política do comando. O módulo não abre caminhos de arquivo
nem baixa a partir de strings. Ele retorna `data`, `format`, `width` e `height`;
autorizar o envio e escolher o canal é sua responsabilidade.

Entradas aceitas: PNG, JPEG e WebP estáticos. Saída: `png` (padrão), `jpeg` ou
`webp`. SVG, PDF, GIF, arquivos arbitrários e imagens animadas são recusados.
`rotate` aceita 0, 90, 180 ou 270 graus. `grayscale` é booleano; `quality` vai de
1 a 100, padrão 80 para JPEG/WebP. PNG usa compressão sem redução de paleta.
A saída remove os metadados e não aplica a orientação EXIF
implicitamente; para girar, informe `rotate`.

## Dimensões e limites

`width` e `height` aceitam inteiros de 1 a 4096; informe um ou ambos.
`fit` aceita `inside` (padrão), `contain` ou `cover`. A transformação não amplia
imagens menores; `contain` pode acrescentar bordas ao canvas solicitado.
Os pixels de entrada são limitados a 16777216 e cada entrada/saída a 10 MB.

Canvas também executa renderização em processo filho; Sharp e Canvas compartilham
duas vagas por processo do bot, sem fila implícita. O prazo padrão do Sharp é
5000 ms; aceita 10–30000 ms e inclui inicialização, transformação e encerramento.
Cancelamento ou fim do prazo encerra o processo filho, incluindo o
processamento nativo, e libera a vaga depois de confirmar o fechamento. A
entrada é copiada, nunca transferida nem alterada.

Cada filho usa uma thread de processamento, cache Sharp desabilitado e heap
JS limitado a 128 MB. A memória nativa do decoder é limitada indiretamente por
bytes, pixels e concorrência, sem teto rígido de RSS. Esta API transforma
imagens; ela não compõe cenas nem oferece texto, fontes ou acesso ao filesystem.

## Erros

- `IMAGE_DEPENDENCY`: Sharp ausente ou sem binário compatível; instale-o no bot.
- `IMAGE_INPUT`: bytes vazios/excessivos ou formato não permitido.
- `IMAGE_OPTIONS`: dimensões, formato, rotação, qualidade ou prazo inválidos.
- `IMAGE_PROCESS`: decoder recusou dados corrompidos, pixels excessivos ou outra
  falha no processo. O módulo não tenta repetir a transformação.
- `EXECUTION_LIMIT`: prazo, concorrência ou tamanho da saída excedidos.
- `EXECUTION_ABORTED`: sinal cancelado.

Graças ao peer opcional, o restante do Yuzuha funciona sem Sharp instalado.
Para compor cartões com texto, avatares, fontes, gradientes, badges ou barras,
use [`yuzuha/canvas`](CANVAS.md) — `yuzuha/canvas/card` para o builder — que tem
seu próprio peer opcional. Sharp transforma uma imagem existente; Canvas monta
uma cena nova. Os dois compartilham o limite de dois processos simultâneos.
Confira se os binários da versão instalada suportam seu sistema operacional e
arquitetura na [instalação do Sharp](https://sharp.pixelplumbing.com/install/)
e na [API de saída do Sharp](https://sharp.pixelplumbing.com/api-output/).

## Entrada de anexo por stream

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

`sendStream` aceita `ReadableStream<Uint8Array>` e retorna o ID da mensagem.
O terceiro argumento opcional escolhe o canal (padrão: o canal atual). Nome e
opções são validados antes de adquirir o reader. O método copia os chunks — até
10000 — e limita o total a `maxBytes` (1–10000000, padrão 10000000). O prazo de
leitura vai de 1 a 30000 ms (padrão 5000). Falha, overflow, timeout ou
cancelamento descartam o conteúdo sem enviar anexos parciais, e o reader é
cancelado e liberado.

A leitura usa backpressure, mas acumula os bytes antes de chamar `sendBytes` —
o SDK 3.3.0 aceita Blob/ArrayBuffer/Uint8Array/URL e não tem contrato de upload
por ReadableStream, então não há transmissão contínua de multipart pela rede.
A memória cresce com os bytes lidos e o buffer final exige outra cópia. O prazo
cobre a leitura, não o upload do SDK. Depois de iniciar o envio, o método
aguarda a confirmação ou a falha do transporte; uma mensagem já enviada não pode
ser desfeita por cancelamento. `ATTACHMENT_TIMEOUT` identifica o prazo de
leitura e `EXECUTION_LIMIT` identifica bytes ou chunks excessivos.


## URLs do CDN

`cdn`/`ctx.cdn` (`avatar`, `banner`, `guildIcon`, `guildBanner`,
`guildSplash`, `memberAvatar`, `memberBanner`, `emoji`, `sticker`,
`asset(url, { size?, format? })`) monta URLs sem depender do cliente;
hashes `a_*` produzem `.gif`. `users.bannerURL` resolve o banner pelo
endpoint de perfil. Configure a base por `YuzuhaOptions.cdn.mediaBase`.
