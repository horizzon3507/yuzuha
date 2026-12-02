# Guia principal: bots em JavaScript e TypeScript

Este é o caminho principal do Yuzuha: comandos e eventos em JS/TS, sem funções
`$...`. O function mode é opcional, importado de `yuzuha/functions`, e compartilha
transporte, persistência, guards e moderação com os comandos nativos.
O client Fluxer.js continua acessível para recursos específicos do SDK.

Os exemplos usam imports públicos de **Yuzuha 0.2.0**. JavaScript usa os mesmos
imports e objetos; TypeScript acrescenta inferência e validação estática.

## Um comando com argumentos inferidos

```ts
import { Yuzuha, arg, defineCommand } from 'yuzuha';

const bot = new Yuzuha({ prefix: '!' });

bot.command(defineCommand({
  name: 'somar',
  description: 'Soma dois números inteiros.',
  args: {
    a: arg.integer().required(),
    b: arg.integer().default(1),
  },
  async run(ctx) {
    const a = ctx.args.get('a'); // number
    const b = ctx.args.get('b'); // number: o padrão resolve a ausência
    await ctx.reply(String(a + b));
  },
}));

await bot.login();
```

`!somar 10 5` responde `15`; `!somar 10` responde `11`. Em TypeScript, a chave
passada a `get` também é conferida; você não precisa de `Number(...)` nem de cast.
Um argumento opcional sem valor padrão inclui `undefined` em seu tipo.

Use schemas de objeto em `defineCommand` ou diretamente em `bot.command`: ambos
normalizam os argumentos para as definições usadas pelo framework, preservando a
inferência. O formato anterior `args: [{ name, type, ... }]` permanece válido e
`ctx.args` mantém a interface de `Map`.

## Argumentos e validação

| Builder | Valor entregue ao handler |
|---|---|
| `arg.string()` / `arg.text()` | `string` |
| `arg.number()` | `number` finito |
| `arg.integer()` | `number` inteiro seguro |
| `arg.boolean()` | `boolean` |
| `arg.user()` | ID de usuário em `string`, normalizado de ID/menção |
| `arg.channel()` | ID de canal em `string`, normalizado de `<#id>` ou ID |
| `arg.role()` | ID de cargo em `string`, normalizado de `<@&id>` ou ID |
| `arg.member()` | `MemberInfo` resolvido no servidor atual (`NOT_IN_GUILD` em DM) |
| `arg.url(options?)` | Instância `URL` validada (`http:`/`https:` por padrão, sem credenciais/`javascript:`/`data:`) |
| `arg.enum(valores)` | União literal `Values[number]` validada de forma case-sensitive |
| `arg.duration()` | Duração em milissegundos, como `number` |
| `arg.custom<T>(nome)` | Tipo customizado registrado em `bot.argumentType(nome, ...)` |

Os builders são imutáveis. `required()`, `optional()` e `default(valor)` definem
como tratar a ausência. `min(n)` e `max(n)` limitam números; em texto limitam o
comprimento. `choices([...])` restringe valores e infere uma união literal.
`validate(predicado, mensagem)` acrescenta uma validação síncrona.

```ts
const modo = arg.text().choices(['resumo', 'completo']).default('resumo');
const quantidade = arg.integer().min(1).max(100).default(10);
const motivo = arg.text().min(3).max(500).rest().required();
```

Argumentos seguem a ordem das propriedades do schema e são posicionais.
`rest()` reúne os tokens restantes e deve estar no último argumento. Aspas
permitem um argumento com espaços. `boolean()` aceita `true/false`, `yes/no`,
`sim/não/nao` e `1/0`.

`user()`, `channel()` e `role()` extraem apenas o snowflake, sem chamadas de
rede. Para resolver um membro já validado no servidor atual como `MemberInfo`,
use `arg.member()`: ele exige servidor (`NOT_IN_GUILD` em DM), consulta
`ctx.resources.users.member` (com fallback para `ctx.transport.member` quando
`resources` não foi injetado) e converte ausência ou 404 em `GuardError` com
`INVALID_ARGUMENT`. `arg.url({ protocols? })` exige `http:`/`https:` por padrão
(ou a lista `protocols` normalizada) e recusa credenciais embutidas,
`javascript:` e `data:`. `arg.enum(['asc', 'desc'])` infere a união literal com
comparação case-sensitive e rejeita listas vazias com `ARGUMENT_SCHEMA`.
Nos comandos legados ou em código que recebe apenas `CommandContext`,
`ctx.args.require(nome)` exige a presença; `string/number/boolean(nome)`
verificam o tipo e retornam `undefined` se ausente.

### Tipos de argumento customizados

Para converter entradas específicas do domínio (itens de loja, códigos, entidades
persistidas) com inferência estática completa em `args` e `flags`, registre um
`CustomArgumentType<T>` em `bot.argumentType(nome, definição)` e referencie-o com
`arg.custom<T>(nome)`:

```ts
import { GuardError, Yuzuha, arg, defineCommand } from 'yuzuha';

interface ItemLoja { id: string; preco: number }

const bot = new Yuzuha({ prefix: '!' });

bot.argumentType<ItemLoja>('item', {
  description: 'Item cadastrado na loja.',
  async parse(raw, ctx) {
    const catalogo = await ctx.data.guild.get('itens', {}) as Record<string, ItemLoja>;
    const item = catalogo[raw.toLowerCase()];
    if (!item) throw new GuardError(`Item inexistente: ${raw}.`, 'INVALID_ARGUMENT');
    return item;
  },
});

bot.command(defineCommand({
  name: 'comprar',
  args: { item: arg.custom<ItemLoja>('item').required() },
  async run(ctx) {
    const item = ctx.args.get('item'); // ItemLoja
    await ctx.reply(`Comprado: ${item.id} (${item.preco} moedas).`);
  },
}));
```

`parse(raw, ctx)` pode ser síncrono ou assíncrono. Quando lança `GuardError`, o
framework anexa `Uso: ...` e trata o resultado como `'guarded'`; outros erros
propagam intactos para `onError`. Nomes vazios, duplicados ou que colidam com
tipos nativos — ou o uso de um tipo ainda não registrado no bot — lançam
`YuzuhaError` com código `'ARGUMENT_TYPE'`.

## Moderação com um serviço compartilhado

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ban',
  guildOnly: true,
  cooldown: '5s',
  args: {
    membro: arg.user().required(),
    motivo: arg.text().min(3).max(500).rest().required(),
  },
  async run(ctx) {
    const caso = await ctx.mod.ban(ctx.args.get('membro'), {
      reason: ctx.args.get('motivo'),
      deleteMessageDays: 0,
    });

    await ctx.reply(`Membro banido. Caso #${caso.id}.`);
  },
});
```

`ctx.mod.ban`, `kick`, `timeout` e `unban` usam as verificações de autor, bot e
hierarquia dos serviços de moderação. O alvo aceita um ID ou objeto com `id`.
O registro de caso é ativado por padrão e o retorno é um `CaseRecord`.
Com `{ record: false, reason: '...' }`, o retorno é `undefined`.

```ts
await ctx.mod.timeout(alvoID, { duration: '10m', reason: 'Spam repetido' });
await ctx.mod.kick(alvoID, { reason: 'Conta abusiva', record: false });
await ctx.mod.unban(alvoID, { reason: 'Recurso aceito' });
```

A ação remota e a persistência do caso não formam uma transação única. Se a ação
ocorrer e o caso falhar, `PartialModerationError` informa o resultado parcial.
Não repita a moderação automaticamente. Veja [estado e execução](STORAGE.md).
O método anterior `ctx.moderate(...)` continua disponível.

## Dados por escopo e atualizações atômicas

```ts
import { assert, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ponto',
  cooldown: '10s',
  async run(ctx) {
    const pontos = await ctx.data.user.update('pontos', atual => {
      assert(typeof atual === 'number', 'O saldo salvo não é numérico.');
      return atual + 1;
    }, 0);

    await ctx.reply(`Você tem ${pontos} pontos.`);
  },
});
```

`ctx.data.user` usa o autor; `guild` usa o servidor atual e exige execução em
servidor; `global` compartilha dados entre comandos daquele store. O escopo de
usuário não inclui o ID do servidor. Todas oferecem `get(nome, fallback?)`,
`set(nome, valor)`, `delete(nome)` e `update(nome, updater, fallback?)`.

`update` executa leitura e escrita na mesma atualização do store. Seu callback
é síncrono: receba e retorne um valor JSON, sem requests ou `await` dentro dele.
A atomicidade cobre o contrato e a transação do store; não é uma transação com
a API do Fluxer nem uma promessa de coordenação de vários processos para JSON.
O valor lido é `JsonValue`, portanto valide seu formato antes de operar. O retorno
de `update` infere o tipo produzido pelo callback; neste exemplo, `number`.

## Mensagens no transporte do Yuzuha

```ts
const enviadaID = await ctx.send('Processando…');
await ctx.edit(enviadaID, 'Concluído.');
await ctx.react('✅');
await ctx.delete(enviadaID);
```

| Método | Destino padrão e retorno |
|---|---|
| `reply(payload)` | Resposta à mensagem original; retorna ID |
| `send(payload, channelID?)` | Canal atual; retorna ID |
| `edit(messageID, payload, channelID?)` | Canal atual; retorna `void` |
| `delete(messageID, channelID?)` | Canal atual; retorna `void` |
| `react(emoji, messageID?, channelID?)` | Mensagem original e canal atual; retorna `void` |

O payload aceita texto ou o objeto do Yuzuha com `content` e `embeds`. Esses
métodos passam pelo transporte, o que permite usar `MockTransport` nos testes.
Para anexos e opções completas de envio, use o SDK.

## Usar o SDK diretamente

`ctx.client` é o client real. `ctx.nativeMessage` é a `Message` original quando
o evento de entrada fornece uma; pode estar ausente em dispatch manual e testes.
O objeto normalizado continua em `ctx.message`.

```ts
const guildID = ctx.requireGuild();
const guild = await ctx.client.guilds.fetch(guildID);
const membro = await guild.members.resolve(alvoID);
await ctx.reply(`${membro.displayName}: ${membro.roles.roleIds.length} cargos.`);
```

Um `CommandContext` construído manualmente precisa receber `native: { client }`
para expor o client. Sem isso, `ctx.client` lança `NATIVE_UNAVAILABLE`.
`bot.handle` com transporte mock pode ser testado usando apenas os serviços do
Yuzuha. Chamadas diretas ao client exigem mocks ou fixtures próprios.

`yuzuha/sdk` reexporta os exports públicos da raiz do SDK. Assim, você pode
importar `Events`, `AttachmentBuilder`, `EmbedBuilder` e os tipos do Fluxer.js.
A assinatura completa dessas classes vem do SDK fixado em 3.4.0.

Os subpaths do SDK também são espelhados: `yuzuha/sdk/client`, `yuzuha/sdk/errors`,
`yuzuha/sdk/message`, `yuzuha/sdk/cluster` e `yuzuha/sdk/internal` equivalem aos
caminhos homônimos de `@fluxerjs/core`. Os pacotes satélites aparecem como
`yuzuha/sdk/types` (com `yuzuha/sdk/types/routes`), `yuzuha/sdk/rest` (com
`yuzuha/sdk/rest/request-manager`), `yuzuha/sdk/ws`, `yuzuha/sdk/builders`,
`yuzuha/sdk/collection` e `yuzuha/sdk/util`. `yuzuha/sdk/voice`,
`yuzuha/sdk/sharding` e `yuzuha/sdk/sharding-redis` reexportam os pacotes
opcionais homônimos e só funcionam quando o peer correspondente está instalado.

## Recursos nativos

As funções `$...` de usuários, cargos, canais, mensagens, coletores, webhooks,
emojis, stickers, threads e convites usam um conjunto de contratos em `Resources`,
também disponível em `ctx.resources`. Scripts e comandos nativos compartilham a
mesma tradução para o SDK.

```ts
const membro = await ctx.resources.users.member(ctx.requireGuild(), alvoID);
const canais = await ctx.resources.channels.list(ctx.requireGuild());
const fixadas = await ctx.resources.messages.pinned(ctx.message.channelID, 10);
await ctx.reply(`${membro.displayName}: ${canais.length} canais, ${fixadas.length} fixadas.`);
```

| Área | Operações principais |
|---|---|
| `users` | `user`, `member`, `members`, `memberCount`, `guild`, `bans`, `auditLogs`, `setPresence` (`(status, activity?)` ou `PresenceInput`), `searchMembers`, `setNickname`, `editGuild`, `me`, `transferOwnership`, `discoveryStatus`, `applyForDiscovery`, `editDiscoveryApplication`, `withdrawDiscoveryApplication` |
| `roles` | `list`, `resolve`, `has`, `create`, `edit`, `delete`, `add`, `remove`, `move`, `setRoleHoistPositions`, `resetRoleHoistPositions` |
| `channels` | `list`, `get`, `create`, `edit`, `delete`, `setSlowmode`, `slowmode`, `sendTyping`, `rtcRegions`, `follow`, `followerStats`, `addRecipient`/`removeRecipient` em grupos de DM, `editThreadDefaults`, `setDefaultForumLayout`, `overwrite`, `permissionsFor`, `move`, `setCategory` |
| `messages` | Histórico com cursores, `pinnedPage`, `reactionUsersPage`, `dm`, `forward`, `crosspost`, `crosspostSource`, `search`/`searchAll` com filtros avançados, `bulkFetch`, `bulkDelete`, `purge`, `bulkDeleteOwn`, `acknowledgePins`, `clearReadState`, `purgeDM`, `deleteAttachment`, `sendTo`, `sendFiles`, `sendBytes`, `sendAttachments` |
| `collectors` | `awaitMessage`, `awaitReaction` (posicional ou `AwaitReactionInput`), streams `collectMessages`/`collectReactions` (AsyncIterable) com `filter` síncrono |
| `gateway` | `fetchMembers` (aguardável por chunks), `requestMembers`, `requestGuildCounts`, `requestChannelCounts`, `requestForumUnreads`, `subscribeThreads`, `send` |
| `instance` | `describe`, `gatewayInfo`, `application`, `oauthApplications`, `emojiMetadata`, `stickerMetadata`, `resolveEmoji`, `emojiSource`, `stickerSource`, `discoveryCategories`, `searchDiscoveryGuilds`, `experiments`, `refreshAttachmentUrls`, `badges`, `channelPostData` |
| `self` | `fetch`, `guilds`, `leaveGuild` e `deleteMyMessages` com verificação sudo |
| `cache` | `stats`, `sweepMessages`, `sweepMembers`, `sweepUsers`, `sweepChannels`, `sweepGuilds`, `cascadeChannel`, `cascadeGuild` |
| `webhooks` | `fetch`, `list`, `create`, `send`, `edit`, `delete`, `fetchMessage`, `editMessage`, `deleteMessage` |
| `expressions` | CRUD de emojis/stickers, `createEmojisBulk`, `createStickersBulk`, `cloneEmoji`, `cloneSticker` |
| `threads` | `create`, `archive`, `unarchive`, `forumPost`, `addMember`, `removeMember`, `members`, `member`, `edit`, `join`, `leave`, `setLocked`, `editSelf`, `editDefaults`, `search` |
| `invites` | `get`, `create`, `delete`, `list`, `vanity`, `setVanity` |

Também há `ctx.deleteCommandMessage()` (degrada `reply` para `send`) e `send`/`reply` aceitam `{ ttlMs }` para mensagens temporárias excluídas pelo timer do bot.
`ctx.expire(messageID, ttlMs, channelID?)` agenda a exclusão de uma mensagem
já existente — par agendado de `ctx.delete`, com a mesma validação de `ttlMs`
(1s–24h, `INVALID_ARGUMENT` síncrono) e o mesmo `deleteLater` injetável do bot.

`ctx.purge(count, { of? })` apaga as últimas `count` mensagens do canal
(1 a 1000; com `of`, só as desse autor) e inclui a mensagem do comando no
lote, fora da contagem. Devolve `{ deleted, via }` — `deleted` exclui os
ids de `include`, portanto a mensagem do comando apagada não conta; `via`
é `'bulk'` ou `'each'` quando a rota em lote falha e a exclusão recai
mensagem a mensagem. O caminho de recursos é `messages.purge(channelID,
{ limit, authorID?, include? })` — lista as últimas `limit` mensagens,
filtra por autor, prefixa os `include` deduplicados ao lote e devolve
`{ deleted, deletedIDs, via }`: `deletedIDs` traz tudo que foi removido
(inclusive os `include` apagados) e `deleted` conta só o que veio da
listagem. `messages.bulkDelete(channelID, ids, { fallback: 'each' })`
aceita um terceiro parâmetro opcional: com `each`, uma falha da própria
rota em lote (ex.: 404/405) repete a exclusão por mensagem — falhas por ID
propagam como antes e a fase por mensagem não é retentada. Em
`ctx.resources`, `purge` e `bulkDelete` exigem `ManageMessages` de autor
e bot em canais de servidor. `purge` é opcional em adaptadores `Resources`
próprios; sem ele, `ctx.purge` lança `NATIVE_UNAVAILABLE`.

`ctx.mod.canBan`/`canKick`/`canModerate` devolvem `false` para falhas de guarda — permissão, hierarquia, alvo inválido e membro ausente (`MEMBER_NOT_FOUND`); erros reais continuam sendo lançados.

`purgeDM` em canais de anotações pessoais (tipo 999) só pode ser chamado por
`bot.resources`, sem wrapper de autorização.

Os retornos são objetos normalizados e serializáveis (`UserInfo`, `MemberInfo`,
`MessageInfo` etc.), não instâncias do SDK. Isso mantém os mesmos dados nos
scripts, nos testes e no contexto nativo. Para métodos não cobertos, use
`ctx.client`; a lista de lacunas está em [FUNCTION-GAPS.md](functions/FUNCTION-GAPS.md).

`messages.pinnedPage(canal, { limit, before })` mantém a ordem de fixação e retorna
`messages`, `pinnedAt`, `hasMore` e `nextBefore`. `messages.reactionUsersPage`
recebe os mesmos argumentos de `reactionUsers` e retorna `users` como IDs,
`hasMore` e `nextAfter`. Os métodos anteriores continuam retornando arrays.
`users.auditLogs(guildID, input?)` continua aceitando `limit` numérico (1 a 100,
padrão 50) e também recebe `{ limit?, userID?, actionType?, before?, after? }`
(cursores `before` e `after` mutuamente exclusivos), retornando entradas com
`changes` (`key`, `oldValue?`, `newValue?`) e `options` normalizado em camelCase
(`channelID`, `messageID`, `deleteMemberDays`, `membersRemoved`, `roleName`,
`applicationID` etc.) ou `null`; no contexto, exige `ViewAuditLog` de autor e bot.
`threads.member(threadID, userID)` retorna um membro individual com flags e
metadados de mute. Adaptadores próprios que implementam os contratos completos
devem fornecer esses métodos; `mockResources` continua aceitando substituições parciais.

Todas as mutações de `ctx.resources.expressions` exigem `ManageExpressions` do
autor e do bot no servidor do contexto. `webhooks.send` e `webhooks.editMessage`
aceitam `embeds` (até 10), `files` (`AttachmentSpec | BinaryAttachmentSpec`, até
10 arquivos e 10 MB), `allowedMentions` (padrão seguro sem menções) e
`threadID`, permitindo enviar apenas embeds ou anexos sem `content`.
`webhooks.edit(id, token, input, reason?)` continua aceitando `string` para
renomear e também recebe `{ name?, avatar?, channelID? }` (`Uint8Array`, data URI
de imagem, base64 ou `null`); quando `channelID` muda no contexto, `ManageWebhooks`
é verificado também no canal de destino. `webhooks.fetchMessage(id, token,
messageID, { threadID? })` devolve `MessageInfo` normalizado com a mesma guarda.
O acesso direto por `bot.resources` ou
`ctx.client` mantém a autoridade do código nativo confiável.

Um bot real cria `FluxerResources` automaticamente. A opção `resources` permite
substituir a implementação; sem ela, `ctx.resources` lança `NATIVE_UNAVAILABLE`.
Os contratos completos são exportados pela raiz do pacote.

```ts
const usuarios = await ctx.resources.messages.reactionUsers(ctx.message.channelID, mensagemID, '👍', 100);
const membros = await ctx.resources.threads.members(threadID, 100, ultimoUsuarioID);
await ctx.resources.channels.move(canalID, 0);
await ctx.resources.channels.setCategory(canalID, null);
```

`reactionUsers` retorna IDs na ordem da API; use o último como cursor `after`.
`threads.members` retorna `ThreadMemberInfo[]`, com `threadID`, `userID`,
`joinedTimestamp` e `flags`; seu cursor também é um ID de usuário. Os dois métodos
aceitam de 1 a 100 itens por chamada. Posições começam em 0. Categorias precisam
pertencer ao mesmo servidor do canal.

`expressions.createEmoji` e `createSticker` recebem imagem **base64**, conforme
o SDK. `$createEmoji[nome;url]` faz o download e a conversão com `ctx.http`;
`$createSticker` recebe base64 diretamente. Edição de sticker suporta nome,
descrição e motivo; tags são aceitas na criação.

`collectors.collectMessages` e `collectors.collectReactions` retornam um
`AsyncIterable` que emite cada item coletado até o limite (`timeMs`, `max` ou
`signal`) ou o cancelamento do comando. `CollectedMessageInfo` inclui todos os
campos de `IncomingMessage` (`id`, `channelID`, `guildID`, `authorID`,
`authorName`, `authorBot`, `content`, `mentions` e `raw`). `awaitMessage`,
`collectMessages`, `collectReactions` e `awaitReaction` (na assinatura posicional,
com `AwaitReactionOptions` ou com `AwaitReactionInput`) aceitam um predicado
síncrono `filter`, validado com `COLLECTOR_BOUNDS` e avaliado após os filtros
embutidos (`userID`, `contains`, `emojis`); se `filter` lançar exceção ou
retornar valor não booleano, o coletor rejeita imediatamente e remove listeners
e timers sem vazamentos. Reações exigem `messageID`: o coletor do SDK é por
mensagem. Iteradores são de uso único; cada chamada cria um novo stream.

`messages.bulkFetch` agrupa pedidos de janela por canal e hidrata as mensagens
por padrão; `hydrate: false` devolve os payloads brutos da API. `searchAll` é a
busca global do client com os mesmos filtros e paginação de `search`.

`gateway.fetchMembers({ guildID, query?, limit?, userIDs?, presences?, nonce?, timeoutMs?, signal? })`
envia o pedido opcode 8 com `nonce` único por chamada e aguarda todos os chunks
`guildMembersChunk` daquele `(guildID, nonce)`, devolvendo `{ guildID, members,
notFound, chunkCount, nonce }` com timeout padrão de `15_000` ms
(`GATEWAY_TIMEOUT`) e suporte a `AbortSignal` (`ABORTED`; `ctx.resources.gateway`
combina `ctx.signal` automaticamente). Os demais métodos de `gateway` enviam
pedidos brutos sem aguardar resposta — os resultados chegam pelos eventos do
client — e `users.guildCounts` / `users.channelCounts` aguardam contagens ao vivo.

Implementações próprias dos contratos `Resources` devem fornecer as áreas
`gateway`, `instance`, `self` e `cache` além das anteriores; `CollectorsResources`
ganhou `collectMessages`/`collectReactions` e `MessagesResources` ganhou
`searchAll`/`bulkFetch`. Para testes que exercitam apenas parte dos recursos,
use `mockResources`, que aceita implementações parciais por método.

## Consulta e gestão de membros e mensagens

`arg.user().anywhere()` marca um argumento `user` que pode vir em qualquer
posição: a menção (`<@id>`/`<@!id>`) ou ID de 17–20 dígitos é removida dos
tokens antes do parse posicional (`purge 2 @user` e `purge @user 2` ligam
`count=2`/`target=id`), e o resto (`arg.string().rest()`) recebe os tokens
restantes. Apenas um `anywhere()` por comando e só em `arg.user()`.

`ctx.members.search(nome, limite?, offset?)` retorna `members`, `total`, `hasMore`
e `indexing`. `ctx.members.setNickname(usuarioOuObjeto, apelidoOuNull, motivo)`
compartilha as verificações de `$nickname`: autor e bot precisam de permissão,
o bot precisa superar o alvo na hierarquia e o dono é protegido. Para alterar
o próprio apelido, o autor pode usar `ChangeNickname`; `ManageNicknames` também
serve. O motivo deve ter de 1 a 512 caracteres; apelido vazio ou null remove.

`ctx.members.resolve(query)` resolve um membro a partir de texto livre:
menção (`<@id>`), ID de snowflake, nome exato ou prefixo, insensível a
acentuação e caixa (normalização NFD). O resultado é `{ status }` com
`found` (`id`, `label` apelido > nome de exibição > nome de usuário,
`mention`, `via`), `ambiguous` (`candidates` com até 5 itens em ordem
determinística) ou `missing` (`query`). `ctx.members.resolveUser(query,
{ default? })` resolve por menção/ID para usuários que talvez não sejam
membros (só `found`/`missing`); com consulta vazia ou ausente,
`default: 'author'` resolve o autor do contexto — inclusive em DMs, sem
exigir servidor — e um ID ou menção em `default` serve de substituto.
`ctx.members.resolveBan(query)` faz o mesmo sobre a
lista de banidos (o encontrado traz `reason`); `users.resolveBan(guildID,
query)` é a forma em recursos.

`cleanReason(texto, { maxLength? })` remove menções de usuário, cargo e
canal, colapsa espaços e trunca em 512 caracteres (o limite de motivos) —
use para compor o motivo a partir do resto do texto do comando.

`channels.overwrite(canal, alvo, input, { merge: true })` aplica os bits
de `input.allow`/`input.deny` como PATCH sobre o overwrite existente:
bits de allow são removidos de deny (e vice-versa), `input.neutral`
devolve bits ao estado herdado e qualquer outro bit é preservado. Sem
`merge` o comportamento é o PUT integral de sempre (`neutral` vira erro).
`channels.lock(canal, { permission?, targetID?, reason? })` nega a
permissão (padrão `SendMessages` em texto, `Connect` em voz; alvo padrão
`@everyone`); `channels.unlock` devolve o bit ao herdado — sem conceder
allow. Ambos retornam `{ channelID, targetID, permission, locked }` e são
idempotentes, com a mesma autorização de `overwrite` (`ManageChannels`).

`users.bannerURL(userID, guildID?, { size? })` lê o banner pelo endpoint de
perfil (banner de servidor primeiro quando `guildID` é dado, depois o
global) — hashes animados (`a_*`) viram `.gif`. `UserProfileInfo` (global e
de servidor) traz `bannerURL` pronto. Objetos de info (usuário, membro,
servidor, emoji) já saem com a extensão correta para assets animados.

`cdn` (raiz e `ctx.cdn`, sem depender do cliente) monta URLs do CDN:
`avatar`, `banner`, `guildIcon`, `guildBanner`, `guildSplash`,
`memberAvatar`, `memberBanner`, `emoji`, `sticker` e `asset(url, { size?,
format? })` (tamanhos de 16 a 4096 em potências de dois). A base de mídia é
configurável por `YuzuhaOptions.cdn.mediaBase` (URL https).

`YuzuhaOptions.emoji` registra um mapa nome → emoji exposto como `bot.emoji`
e `ctx.emoji` em comandos e eventos com contexto (`ctx.emoji['check']`).
As entradas são copiadas na construção para um registro sem protótipo
(`ctx.emoji['constructor']` não resolve membros herdados). O registro é
vivo: mutações por `bot.emoji` aparecem nos próximos contextos sem recriar
o bot; um conjunto novo exige novas opções na construção, pois o reload de
comandos não reconstrói o bot.

`resources.users.setNickname` é o port de baixo nível, como acesso direto ao SDK;
use `ctx.members` para autorização do autor. Os demais ports mantêm a autoridade
remota do bot e não substituem guards declarativos do comando.

```ts
const page = await ctx.resources.messages.search({
  content: 'reunião', guildID: ctx.guildID, limit: 25,
});
const history = await ctx.resources.messages.list(ctx.message.channelID, 20, { before: mensagemID });
await ctx.resources.messages.dm(usuarioID, 'Olá!');
await ctx.resources.messages.forward(destinoID, origemID, mensagemID);
await ctx.resources.messages.sendAttachments(ctx.message.channelID, [
  { name: 'a.txt', data: new TextEncoder().encode('conteúdo'), description: 'Texto' },
  { name: 'b.png', url: 'https://example.com/b.png' },
]);
```

Busca de mensagens retorna `{ indexing, messages, total, cursor }`; encaminhe
`cursor` para a próxima busca. Apenas um de `before`/`after`/`around` é permitido
no histórico. `threads.search` retorna indexação e `retryAfter` quando o índice
não está pronto. Anexos nativos aceitam até 10 arquivos e 10 MB de bytes no total;
as URLs são transferidas pelo SDK, sujeitas à sua política e aos limites remotos.

### Transações entre chaves

```ts
const contagem = await ctx.data.transaction(tx => {
  const guild = tx.guild.update('usos', value => Number(value) + 1, 0);
  tx.user.update('usos', value => Number(value) + 1, 0);
  tx.global.set('ultimoServidor', ctx.guildID);
  return guild;
});
```

`tx.guild`, `tx.user` e `tx.global` oferecem `get`, `set`, `delete` e `update`
síncronos. Uma exceção, resultado não clonável, callback assíncrono ou estado
inválido aborta tudo. Entradas, leituras e retorno são isolados por cópia; guardar
a referência `tx` não permite usá-la depois. Em DM, global/user funcionam;
acessar guild aborta a transação. Não aguarde I/O dentro do callback.

## Perfis, voz e execução

```ts
await ctx.mod.move('123', { channelID: '456', reason: 'organizar a sala' });
await ctx.mod.mute('123', { enabled: true, reason: 'ruído' });
await ctx.mod.deafen('123', { enabled: false, reason: 'restaurar áudio' });
const perfil = await ctx.resources.users.profile('123', ctx.guildID);
const contagens = await ctx.resources.users.guildCounts(ctx.guildID, { signal: ctx.signal });
const ativas = await ctx.resources.threads.active(ctx.requireGuild());
const arquivadas = await ctx.resources.threads.archived('456', { type: 'public', limit: 50 });
```

As três ações de voz exigem motivo, permissões do autor e do bot e hierarquia.
`move` aceita `channelID: null` para desconectar e verifica permissões efetivas no
destino; o adaptador recusa destino fora do servidor ou sem tipo de voz. As regras
de permissão gerais são conservadoras e também exigem o grant no servidor.
Use `record: false` para omitir caso, mantendo os guards e o registro de efeito.
Uma falha ao salvar o caso após a ação gera `PartialModerationError`.

Threads arquivadas aceitam `public`, `private` ou `joined`. Limite é 2–100;
`before` é um timestamp nos dois primeiros tipos e ID no tipo `joined`.
O retorno inclui `threads`, `members`, `hasMore` e `nextBefore`; contagens ao vivo
aguardam eventos do gateway com timeout de 5s (configurável de 1 a 60000 ms).

`channels.create` aceita tipo `GuildLink` com `url` HTTP(S), e `channels.edit`
aceita `url`, `contentWarningLevel` (0, 1 ou null) e `contentWarningText`.
Os helpers de script verificam autor/bot e o servidor; ports nativos seguem
a autoridade do client. `bot.voiceStates` e `ctx.voiceStates` (`VoiceStateTracker`)
rastreiam em memória os estados de voz dos servidores (`get(guildID, userID)`,
`guild(guildID)`, `channel(guildID, channelID)`, `userChannel(guildID, userID)`,
`size`, `clear(guildID?)`), sincronizados automaticamente por `voiceStateUpdate`,
`voiceStatesSync`, `channelDelete`, `guildDelete` e encerrados em `destroy()`.
`ctx.voice` delega áudio ao pacote oficial opcional;
`ctx.music` oferece filas e controles Lavalink; `FluxerLavalinkBridge` publica
o áudio no Fluxer usando o plugin `yuzuha-audio` no servidor Lavalink.
Veja instalação, métodos e limites em [MUSIC.md](MUSIC.md).

TTL, `userFor` e transações declarativas estão descritos em
[STORAGE.md](STORAGE.md). Logs opcionais e correlação ficam em
[OBSERVABILITY.md](OBSERVABILITY.md).

## Agendamentos

```ts
const id = await ctx.scheduler.add({
  guildID: ctx.requireGuild(),
  channelID: ctx.message.channelID,
  authorID: ctx.authorID,
  command: 'status',
  input: '',
  due: Date.now() + 60_000,
  interval: 24 * 3_600_000, // opcional
});

await ctx.scheduler.cancel(id);
const tarefas = await ctx.scheduler.list();
```

O scheduler é persistente no store, inicia junto com `login` e para em `destroy`.
Cada tarefa é reivindicada atomicamente antes da execução; o padrão de retry é
30 segundos e até cinco tentativas. Tarefas repetíveis avançam o vencimento sem
acumular execuções atrasadas. Use `scheduler: false` para desligar ou injete uma
instância própria em `scheduler`.

```ts
const id = await ctx.scheduler.add({
  guildID: ctx.guildID, channelID: ctx.message.channelID, authorID: ctx.authorID,
  command: 'lembrete', input: 'reunião', due: Date.now() + 60_000,
  maxAttempts: 3, retryDelayMs: 10_000, retryBackoff: 2,
});
await ctx.scheduler.pause(id);
await ctx.scheduler.edit(id, { input: 'reunião da equipe', interval: null });
await ctx.scheduler.resume(id, Date.now() + 120_000);
```

`interval: null` remove repetição. Pausar mantém o vencimento; retomar pode
definir outro e reinicia o contador de tentativas. Alterações em tarefas já
reivindicadas falham com `SCHEDULE_RUNNING`. `maxAttempts` aceita 1–100,
`retryDelayMs` aceita 1–604800000 ms e `retryBackoff` aceita 1–10. O atraso
exponencial é limitado a sete dias. Campos são opcionais e compatíveis com schema 2.

Guards e falhas após moderação aplicada, mesmo com `record: false`, são terminais.
Falhas operacionais anteriores recebem retry. `ScheduleExecutionError(false)`
permite sinalizar falhas terminais em callbacks próprios. Tarefas interrompidas
por queda do processo podem ser recuperadas: use comandos idempotentes; a API
remota e o store não formam uma transação distribuída.

```ts
const falhas = await ctx.scheduler.failed();
const historico = await ctx.scheduler.history();
if (falhas[0]?.retryable) await ctx.scheduler.retry(falhas[0].id, Date.now() + 60_000);
```

O ID de reexecução é o da entrada do histórico. O padrão retém 1000 execuções,
com snapshot, resultado, instantes e código de erro. Guards e efeitos de moderação
recusam reexecução manual. Heartbeat mantém a reserva de tarefas longas e falhas de
manutenção chegam aos hooks; veja os limites em [STORAGE.md](STORAGE.md).

## HTTP

```ts
const resposta = await ctx.http.request({
  method: 'GET',
  url: 'https://api.exemplo.com/itens',
  headers: { Accept: 'application/json' },
});
const dados = JSON.parse(resposta.body) as unknown;
```

`ctx.http` é um `HttpService` com timeout de 5s, limite de 1 MB e bloqueio de
hosts privados/loopback/metadados por padrão. A allowlist, o tempo, o limite e a
implementação de `fetch` são configuráveis:

```ts
import { HttpService, Yuzuha } from 'yuzuha';

const http = new HttpService({
  timeoutMs: 10_000,
  maxBytes: 2_000_000,
  allowedHosts: ['api.exemplo.com'],
});

const bot = new Yuzuha({ prefix: '!', http });
```

Redirecionamentos são seguidos manualmente e revalidados contra a mesma política.
Credenciais `Authorization`, `Proxy-Authorization` e `Cookie` são removidas
quando o destino muda de origem. Para imagens e outros binários, use
`ctx.http.requestBytes({ method: 'GET', url })`: o retorno é
`HttpResponse<Uint8Array>`, com os mesmos controles de rede, tamanho e tempo.
`http: false` remove o serviço e faz `ctx.http` lançar `NATIVE_UNAVAILABLE`.

## Testes offline com recursos simulados

```ts
import { mockResources } from 'yuzuha/testing';

const users = {
  async user(id: string) {
    return { id, username: 'ana', displayName: 'Ana', bot: false,
      avatarURL: null, bannerURL: null, createdTimestamp: 0 };
  },
};

const resources = mockResources({ users });
```

`mockResources` preenche áreas e métodos não informados com uma implementação que
lança `NATIVE_UNAVAILABLE` ao ser chamada. Sobrescreva só os métodos exercitados;
campos privados e o `this` da implementação são preservados. O helper não substitui o SDK real:
testes de integração ainda precisam de fixtures próprios.

## Checks e middleware por comando

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'status',
  checks: [ctx => ctx.guildID !== '' || 'Use em um servidor.'],
  middleware: [async (ctx, next) => {
    const inicio = performance.now();
    await next();
    console.log(ctx.command.name, performance.now() - inicio);
  }],
  async run(ctx) {
    await ctx.reply('Operando.');
  },
});
```

Um check pode ser assíncrono. `false` recusa a execução; uma string recusa com
aquela mensagem — ambos geram `GuardError` com motivo `CHECK_FAILED`. `true` ou
`undefined` continuam. Os checks rodam após a preparação (permissões, argumentos e
cooldown) e antes dos middlewares globais e locais. Cooldowns declarativos e
`ctx.cooldown(...)` preenchem `GuardError.remainingMs` em milissegundos,
permitindo tratamento específico em `hooks.onCooldown` e `hooks.onDenied`.

### Cooldown com escopos, múltiplos usos e bypass (`CooldownOptions`)

Além de `string | number` (que preserva a chave padrão por servidor, canal, autor
e comando), `Command.cooldown` e `ctx.cooldown(opções, mensagem?)` aceitam
`CooldownOptions`:

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'relatorio',
  cooldown: {
    duration: '30s',
    scope: 'guild',
    uses: 3,
    bypass: ctx => ctx.authorID === '1',
  },
  async run(ctx) {
    await ctx.reply('Relatório gerado.');
  },
});
```

- `scope` (`CooldownScope`): omitido usa `[guildID, channelID, authorID, commandName]`;
  `'user'` isola por autor em todos os canais/servidores; `'channel'` compartilha
  a janela no canal; `'guild'` compartilha no servidor (com fallback para
  `channelID` em DM); `'global'` aplica uma única janela global ao comando.
- `uses`: inteiro positivo (padrão `1`) com o número de execuções permitidas na
  janela fixa `[start, start + durationMs)`.
- `bypass(ctx)`: função síncrona ou assíncrona; quando retorna `true`, ignora o
  cooldown sem consumir uso da janela. Em subcomandos, cada nível da `lineage`
  avalia seu próprio `scope`, `uses` e `bypass`. Opções inválidas lançam
  `YuzuhaError` com código `COMMAND_METADATA`.
`ctx.assert(condição, mensagem)` lança `GuardError` para recusar dentro de um handler. Para estreitar tipos no
TypeScript, importe `assert` de `yuzuha`, como no exemplo de dados acima;
`ctx.assert` oferece a mesma recusa em runtime sem estreitamento estático.

Middleware usa `await next()` para continuar e pode omiti-lo para interromper.
É executado na ordem de registro, com o retorno passando pela ordem inversa.
Chamadas repetidas de `next()` são erros. O middleware global de `bot.use` e de
plugins continua disponível.

## Cancelamento e encerramento

`ctx.signal` recebe o sinal de encerramento do bot. HTTP e collectors acessados
pelo contexto combinam esse sinal com um sinal adicional da chamada, encerrando
esperas e removendo listeners. HTTP retorna `EXECUTION_ABORTED`; timeout continua
como `HTTP_TIMEOUT`. O runtime verifica cancelamento entre avaliações e `$try`
não o captura. Use-o também em operações próprias que
aceitem `AbortSignal` ou verifique-o em trabalho prolongado. O cancelamento é
cooperativo: não desfaz uma ação de moderação já confirmada nem interrompe toda
Promise automaticamente. O bot aguarda trabalho rastreado antes de encerrar.

## Eventos tipados e erros assíncronos

Para handlers que precisam de serviços do contexto — estado, moderação, recursos
autorizados, HTTP ou Canvas — sobre qualquer `ClientEventName` do SDK, use
`bot.contextEvent` (ou `defineContextEvent` em plugins com `contextEvents`):

```ts
bot.contextEvent({
  event: 'guildMemberAdd',
  channelID: '1234567890',
  async run(ctx, membro) {
    const card = ctx.canvas.create(900, 260, { background: '#101722' })
      .text(`Bem-vindo, ${membro.displayName}!`, {
        x: 36, y: 40, maxWidth: 820, fontSize: 38, minFontSize: 24, weight: 700,
      });
    await ctx.canvas.send(card, { name: 'boas-vindas.png' });
  },
});
```

`adaptClientEvent` normaliza defensivamente `guildID`, `channelID`, `userID`,
`userName`, `userBot`, `messageID`, `content`, `oldContent`, `emoji` e `message`
(quando aplicável) em `ctx.event`, além de expor a tupla original congelada em
`ctx.eventArgs` e os parâmetros tipados `...args` de `ClientEvents[K]`. `ignoreBots`
(`true` por padrão) ignora eventos cujo ator foi identificado como bot; `channelID`
e `actorID` substituem o canal de saída padrão e o principal usado em `ctx.data.user`
e na autorização de `ctx.resources`. O canal padrão de `ctx.send` e `ctx.canvas`
vem de `channelID` ou do canal normalizado do evento; eventos sem canal exigem
passá-lo explicitamente. Consulte [CANVAS.md](CANVAS.md) para instalação, formatos e exemplos.

Com o `bot` criado, registre listeners usando os nomes do SDK:

```ts
import { defineEvent } from 'yuzuha';
import { Events } from 'yuzuha/sdk';

bot.once(Events.Ready, () => {
  console.log('Conectado.');
});

bot.event(defineEvent({
  event: Events.GuildMemberAdd,
  async run(membro) {
    console.log(`${membro.displayName} entrou em ${membro.guild.name}.`);
  },
}));
```

Os parâmetros de cada evento são inferidos do SDK. `Events.Ready`, por exemplo,
não recebe argumentos. Os handlers recebem os objetos nativos, não um
`CommandContext`. Para enviar mensagens, use o client ou um serviço seu.

`bot.on(evento, handler)` e `bot.once(evento, handler)` aceitam funções síncronas
ou assíncronas. `bot.off(evento, handler)` remove as inscrições daquele callback;
preserve sua referência para removê-lo depois. Uma definição `defineEvent` pode
usar `once: true` e ser passada a `bot.event` ou a um plugin.

O framework encaminha exceções e rejeições para `onError`, rastreia handlers em
execução e remove seus listeners no encerramento. Eventos não têm contexto de
comando nesse callback de erro. Os handlers podem executar concorrentemente;
`emit` do client não aguarda suas Promises. Use `bot.signal` em operações de
listener que aceitem cancelamento.

Erros do gateway emitidos em `Events.Error` e `Events.ShardError` também chegam
a `onError(error)` sem contexto de comando, mesmo sem um listener do consumidor.
Quando o SDK emite os dois eventos para a mesma falha de shard, o framework a
reporta uma vez. Sem `onError`, o tratamento padrão escreve o erro em
`console.error`; `destroy()` aguarda os relatórios pendentes antes de terminar.

Listeners registrados diretamente em `bot.client.on` continuam sob o ciclo de
vida e tratamento de erros do consumidor. Prefira `bot.on` quando quiser o
tratamento oferecido pelo Yuzuha.

## Plugins que agrupam capacidades

```ts
import { defineCommand, defineEvent } from 'yuzuha';
import { Events } from 'yuzuha/sdk';

bot.plugin({
  name: 'utilidades',
  commands: [defineCommand({
    name: 'ping',
    async run(ctx) {
      await ctx.reply('Pong!');
    },
  })],
  events: [defineEvent({
    event: Events.Ready,
    once: true,
    run() {
      console.log('Utilidades carregadas.');
    },
  })],
});
```

O mesmo plugin pode incluir `functions` e `middleware`. As funções ficam
disponíveis para validar scripts de seus comandos. Nome duplicado de plugin,
conflitos de comandos/funções e eventos inválidos são rejeitados antes de
registrar as capacidades do plugin.

O comando nativo e o comando com `code` usam a mesma registry: nomes e aliases
não podem disputar o mesmo espaço. Comandos com `code` e eventos de script
exigem um engine instalado: `engine: functions()` nas opções ou `bot.useEngine(...)`.
Plugins não constituem um sandbox de JS/TS;
seu código tem as permissões normais do processo Node.

A [referência do framework](FRAMEWORK.md) detalha carregamento de diretórios,
recarga, middleware global e composição com funções de script.

## Subcomandos, flags e ajuda

Uma árvore em `subcommands` organiza comandos sem exigir roteamento no handler.
O grupo abaixo aceita `!config prefixo ?` e o alias `!cfg prefixo ?`:

```ts
import { arg, defineCommand } from 'yuzuha';

export const config = defineCommand({
  name: 'config',
  aliases: ['cfg'],
  guildOnly: true,
  permissions: ['ManageGuild'],
  subcommands: [defineCommand({
    name: 'prefixo',
    description: 'Salva o prefixo deste servidor.',
    args: { valor: arg.text().min(1).max(10).required() },
    flags: { confirmar: arg.boolean().alias('c').default(false) },
    examples: ['!config prefixo ? --confirmar'],
    async run(ctx) {
      if (!ctx.flags.get('confirmar')) {
        await ctx.reply(`Prefixo proposto: ${ctx.args.get('valor')}. Use --confirmar para salvar.`);
        return;
      }
      await ctx.data.guild.set('prefix', ctx.args.get('valor'));
      await ctx.reply('Prefixo salvo.');
    },
  })],
});
```

Salvar o prefixo não altera uma configuração estática. Para usar esse dado no
roteamento, configure a função `prefix` do bot para ler o store.

Grupos não declaram `args` ou `flags`; cada folha define a entrada que recebe.
Aliases são únicos entre irmãos, sem distinguir maiúsculas de minúsculas.
Restrições de servidor (`guildOnly`), dono (`ownerOnly`), servidores de
desenvolvimento (`devOnly`), permissões de autor/bot, checks, middleware e
cooldown dos grupos continuam valendo nos filhos. Políticas HTTP só podem restringir
as políticas ancestrais. O registro e a recarga validam a árvore inteira antes
de substituir comandos.

Flags usam os mesmos tipos, escolhas, valores padrão e validadores de `args`:

```ts
export const aviso = defineCommand({
  name: 'aviso',
  args: { membro: arg.user().required() },
  flags: {
    motivo: arg.text().alias('m').required(),
    prioridade: arg.string().choices(['normal', 'alta']).default('normal'),
    silencioso: arg.boolean().default(false),
  },
  examples: ['!aviso @membro --motivo "spam no chat" --silencioso'],
  async run(ctx) {
    const motivo: string = ctx.flags.get('motivo');
    const prioridade: 'normal' | 'alta' = ctx.flags.get('prioridade');
    const silencioso: boolean = ctx.flags.get('silencioso');
    await ctx.reply(`${ctx.args.get('membro')}: ${motivo} (${prioridade}, ${silencioso})`);
  },
});
```

- Valores aceitam `--motivo texto`, `--motivo=texto` ou `-m texto`.
- Aspas agrupam valores com espaços, inclusive `--motivo="spam no chat"`.
- Uma flag booleana sem valor significa `true`; use `--silencioso=false` para `false`.
- `--` encerra a leitura de flags; o restante vira entrada posicional.
- Números negativos continuam válidos como valores numéricos.
- Flags desconhecidas, repetidas ou sem valor exigido são recusadas antes do handler.
- Comandos sem declaração de flags preservam sua entrada posicional.

`bot.help()` mantém o catálogo de comandos visíveis.
`bot.help('aviso', '!')` e `bot.help('config prefixo', '!')` mostram uso,
argumentos, flags, escolhas, padrões, exemplos e subcomandos disponíveis; `helpRenderer` em `YuzuhaOptions` permite personalizar essa formatação preservando a filtragem de itens `hidden`.
Erros de entrada acrescentam o uso esperado. `hidden` omite comandos da ajuda;
isso não substitui autorização. Os metadados também estão no JSON de
`yuzuha check`; veja [CLI.md](CLI.md).

## Autorização, lotes e streaming

`ctx.resources.roles`, `channels` e `webhooks` compartilham as verificações de
permissão do autor e do bot com scripts. O acesso direto por `bot.resources` ou
`bot.client` continua usando a autoridade do bot. Veja as regras e limitações
em [PARITY.md](PARITY.md) e as mudanças de ports em
[VERSIONING.md](../VERSIONING.md).

`bot.scriptEvent` e `plugin.scriptEvents` adicionam eventos de script com contexto
próprio; eventos nativos continuam recebendo os objetos originais do SDK.
Cron com fusos e retry/concorrência, HTTP em streaming/multipart e manutenção de
estado têm guias específicos:

- [Eventos](EVENTS.md): payloads parciais, principal de autorização e encerramento.
- [Scheduler](SCHEDULER.md): expressão, timezone, atrasos e claims.
- [HTTP](HTTP.md): limites, sinais e políticas por comando.
- [Estado](STORAGE.md): limpeza com cursor, estatísticas e backup/restauração.
- [CLI](CLI.md): lint, catálogos e cenários JSON sem conexão.
