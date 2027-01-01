# Versionamento

A Yuzuha usa [SemVer 2.0.0](https://semver.org/) sem prefixo. A biblioteca e a
CLI compartilham o pacote npm e a versão **0.10.0**.

## Pacote e histórico

| Lugar | Formato nesta versão |
|---|---|
| `package.json` e entrada raiz de `package-lock.json` | `0.10.0` |
| Pacote npm e saída de `yuzuha --version` | `0.10.0` |
| Título do changelog | `## 0.10.0 · 01/01/2027` |
| Nome da tag Git, se criada | `0.10.0` |

As novas tags usam o número do pacote. As tags históricas mantêm o prefixo
original. Os dois changelogs usam as mesmas versões e datas em `DD/MM/YYYY`.

## Compatibilidade

A série `0.x` ainda evolui. Mesmo assim, correções patch preservam os imports
públicos e os comandos documentados; mudanças incompatíveis recebem uma nota
explícita no changelog.

Mudanças incompatíveis planejadas devem entrar numa versão minor enquanto
estivermos em `0.x`. Ao chegar a `1.0.0`, mudanças incompatíveis exigem major;
novas funcionalidades compatíveis, minor; correções compatíveis, patch.

Os exports públicos são `yuzuha`, `yuzuha/functions`, `yuzuha/api`, `yuzuha/api/full`,
`yuzuha/sdk`, `yuzuha/sdk/*`, `yuzuha/testing`, `yuzuha/tooling`, `yuzuha/metrics`,
`yuzuha/music`, `yuzuha/images`, `yuzuha/canvas` e `yuzuha/canvas/card`.
O contrato inclui o esquema persistido, a gramática e as funções documentadas.
Caminhos internos de `src/` podem mudar.

A versão do SDK é fixada separadamente. Atualizá-la exige revisar
[PARITY.md](docs/PARITY.md), o adaptador e o teste de consumidor. A versão do bot
gerado por `init` pertence ao consumidor e não precisa acompanhar a biblioteca.

## Preparar uma atualização

### Migrar para 0.10.0

- Atualize o Fluxer.js para **3.5.0** se o projeto também o instala diretamente.
  Confira os peers opcionais de voz e sharding usados pelo bot.
- Use `yuzuha/api` com o cliente do bot. A validação padrão é `basic`.
  Em `yuzuha/api/full`, configure a instância e forneça a credencial exigida
  por cada operação. A validação padrão é `strict`. Veja o [guia HTTP](docs/FLUXER-API.md).
- **Mudança incompatível.** Scripts que liam `token` de `$webhooks` ou
  `$createWebhook` devem manter essa credencial no adaptador nativo. Para
  entregas compatíveis, use `$webhookCallback` com o ID do webhook.
  Confira as permissões do autor e do bot antes de gerenciar convites.
- Adaptadores próprios podem implementar os recursos opcionais `stages`,
  `polls` e `soundboard` para habilitar os comandos correspondentes.

### Migrar para 0.9.0

A 0.9.0 atualiza o SDK fixado para **3.4.0**, amplia o function mode para
**471 funções** e adiciona `bootstrap()`/`config: {...}` de forma compatível.
A gramática dos scripts e o schema persistido não mudam. A mudança jurídica é
a relicença para Apache 2.0; documentação e distribuição ganham um website
estático próprio.

- Revise avisos de copyright, redistribuição e compliance ao sair de MIT para
  Apache 2.0. O texto canônico fica em `LICENSE` e na extensão de editor.
- O SDK 3.4.0 usa os endpoints hospedados de fluxer.com por padrão. Bots em
  instâncias auto-hospedadas devem manter `discovery` ou `clientOptions`
  explícitos. Tipos de API com campos novos obrigatórios e validação mais
  estrita de IDs em managers vêm do SDK; fixtures locais podem precisar desses
  campos.
- `LimitedCollection` passa a comportar-se como LRU ao ler/atualizar entradas
  quando há limite. Revise consumidores que dependiam da ordem de inserção.
- `@fluxerjs/sharding-redis` é peer opcional e aparece espelhado em
  `yuzuha/sdk/sharding-redis`; instale-o com `redis` apenas para sharding
  multi-máquina.
- Eventos 3.4.0 são redigidos em scripts: `voiceSignal` não expõe `data`,
  `from`, SDP/candidates ou connection IDs; `operatorPassUpdate` expõe somente
  a ocorrência redigida.
- Recursos `Resources` novos são opcionais nos contratos, então adaptadores
  próprios existentes continuam compilando; implemente-os para habilitar as
  funções correspondentes.
- O website em `website/` é artefato estático de documentação; ele não é
  necessário para executar bots nem altera o pacote consumido por Node.
- Projetos novos usam `src/index` com `bootstrap()`, mas `yuzuha.config`
  continua descoberto primeiro quando existe. Em `src/index`, `./commands`
  aponta para a pasta `commands` na raiz do projeto.
- Comandos de instalação documentados passam a apontar para `yuzuha@0.9.0`.

```sh
npm install yuzuha@0.9.0
```

### Migrar para 0.8.0

A 0.8.0 integra 459 funções e o contrato de paridade segura de nove pacotes do
SDK: 934/934 itens seguros cobertos, zero pending. As exclusões de lifecycle,
internals, credenciais, eval e transporte cru continuam em
[PARITY.md](docs/PARITY.md). O SDK permanece em 3.3.0 e o schema SQLite em 3.

- Operações administrativas de cache, instância, gateway e snapshots de
  shard/cluster exigem dono do bot; não encaminhe tokens ou segredos sudo.
- Eventos de script passam a aceitar os eventos seguros do SDK e seis eventos
  de voz. `$eventData` retorna payload normalizado/redigido; debug e WebAuthn
  continuam fora dos scripts. Revise contexto parcial, ator e canal explícito.
- Voz/música depende dos adaptadores/plugins opcionais. Controles respeitam
  permissões de autor/bot, canal e cancelamento; não recebem streams JS crus.
- Stores próprios podem manter o caminho genérico de transação. SQLite usa
  escritas pontuais opcionais de variáveis/casos sem alterar schema nem backup.

```sh
npm install yuzuha@0.8.0
```

### Migrar para 0.7.0

A 0.7.0 é uma release minor na família `0.x` que amplia a integração nativa com
sharding, clusters, eventos do SDK, gateway, voz, auditoria, webhooks,
collectors, presença, varredura de caches e descoberta de instância. O schema
persistido do `SQLiteStore` permanece em **3** (`State` e `StateBackup`
inalterados) e o SDK fixado continua em `3.3.0`. Observe os contratos abaixo ao
atualizar:

- **Autorização de `users.auditLogs` no contexto:** quando a autorização de
  recursos está ativa (padrão), `ctx.resources.users.auditLogs(guildID, input?)`
  passa a validar o servidor atual e exigir `ViewAuditLog` para o autor e para o
  bot antes da consulta, aceitando número (`limit`) ou `AuditLogQueryInput`
  (`limit`, `userID`, `actionType`, `before`, `after`) e expondo `changes` e
  `options` normalizados em cada `AuditLogInfo`. Chamadas administrativas fora do
  escopo de um autor devem usar `bot.resources.users.auditLogs(...)`; em testes
  offline com `MockTransport`, conceda `PermissionFlags.ViewAuditLog` aos atores
  que consultam auditoria pelo contexto.
- **Sharding nativo, CLI e `YuzuhaCluster`:** `bot.shard` e `ctx.shard` expõem
  `BotShard` (`id`, `ids`, `count`, `isLeader`, `shardIdForGuild`,
  `broadcastEval`, `fetchClientValues`, `respawn`). Em topologias multi-shard sem
  `lock` distribuído, o `Scheduler` e a varredura de variáveis rodam apenas no
  shard líder por padrão (`schedulerMode: 'leader'`); `yuzuha run --shards <auto|N>
  [--shards-per-process <N>]` supervisiona processos filhos via
  `@fluxerjs/sharding`, e `YuzuhaCluster` gerencia múltiplos bots independentes
  em um único processo sobre `ClientCluster`.
- **Eventos, logs de gateway, membros e voz:** `bot.contextEvent`,
  `defineContextEvent` e `plugin.contextEvents` agora aceitam qualquer
  `ClientEventName` do SDK (normalizado por `adaptClientEvent`, com remoção em
  `bot.off` e `bot.unplugin`); `YuzuhaOptions.gatewayLogs` encaminha eventos de
  conexão e shards a `onLog`/`logger` (desligado por padrão);
  `gateway.fetchMembers` aguarda chunks de membros com `nonce` isolado e
  `AbortSignal`; e `bot.voiceStates` / `ctx.voiceStates` (`VoiceStateTracker`)
  mantêm o mapa vivo de estados de voz e limpam seus listeners em `destroy()` ou
  falha de `login()`.
- **Webhooks ricos, collectors, presença, caches e discovery:** `webhooks.send` e
  `webhooks.editMessage` suportam embeds, arquivos, `allowedMentions` e
  `threadID`, `webhooks.edit` aceita `{ name?, avatar?, channelID? }` (exigindo
  `ManageWebhooks` também no canal de destino ao mover) e `webhooks.fetchMessage`
  lê mensagens normalizadas; `CollectedMessageInfo` passa a estender
  `IncomingMessage` com metadados completos e todos os métodos de `collectors`
  aceitam `filter` síncrono; `users.setPresence` / `bot.setPresence` aceitam
  `PresenceInput` rico ao lado de `bot.rotatePresence`; e `YuzuhaOptions` /
  `defineConfig` ganham `cacheSweepers` e `discovery` (`Yuzuha.fromDiscovery`),
  inspecionados pela checagem `client` do `yuzuha doctor`.

```sh
npm install yuzuha@0.7.0
```

### Migrar para 0.6.0

A 0.6.0 é uma release minor compatível na família `0.x`: o schema persistido do
`SQLiteStore` permanece em **3** (`State` e `StateBackup` inalterados), o SDK
permanece em `3.3.0`, todas as mensagens padrão em português (`DEFAULT_MESSAGES`)
são preservadas sem alterações e o novo subpath `yuzuha/metrics` soma-se aos
exports públicos. Considere quatro notas de contrato e tipagem:

- **`ArgumentValue` ampliado para tipos ricos e customizados:** para acomodar
  `arg.custom<T>(...)`, `arg.member()` (`MemberInfo`) e `arg.url()` (`URL`), o
  alias `ArgumentValue` passou a `unknown`. Comandos definidos com `defineCommand`
  e schemas `arg.*` continuam com inferência estática exata em `ctx.args` e
  `ctx.flags`; código externo que consumia `parseArguments` ou `ArgumentBag` sem
  schema deve usar `bag.string(...)`, `bag.number(...)`, `bag.boolean(...)` ou
  estreitamento explícito. Parsers assíncronos (`arg.custom` async e `arg.member`)
  em chamadas manuais fora do despacho do bot exigem `parseArgumentsAsync` e
  `parseFlagsAsync`.
- **Ciclo de vida de plugins (`setup` assíncrono e `unregisterAll`):** plugins
  declarativos ou com `setup` síncrono continuam retornando `this` em
  `bot.plugin(...)`; quando `plugin.setup` retorna uma `Promise`
  (`AsyncYuzuhaPlugin`), `bot.plugin(...)` retorna `Promise<this>` — aguarde a
  instalação com `await bot.plugin(...)`. Motores `ScriptEngine` customizados
  podem implementar `unregisterAll?(names)` opcional para suportar remoção de
  funções em `bot.unplugin(name)`.
- **`RateLimiter.cooldown` com `maxUses` opcional:** o terceiro parâmetro
  `maxUses?: number` em `RateLimiter.cooldown(key, durationMs, maxUses?)` é
  opcional; limitadores customizados de 2 argumentos continuam válidos para
  janelas de uso único e devem honrar `maxUses` se o bot utilizar
  `cooldown: { duration, uses }`.
- **Configurações por servidor (`GuildSettings`):** `GuildSettings` persiste sob
  o namespace padrão `settings:` nas variáveis de servidor do `Store` existente,
  sem migração de banco de dados.

```sh
npm install yuzuha@0.6.0
```

### Migrar para 0.5.0

A 0.5.0 migra a modelagem interna do `SQLiteStore` para o **schema 3**
normalizado e adiciona os ports distribuídos `RateLimiter` e `Lock`. Antes de
atualizar, faça um backup do banco SQLite (`yuzuha data backup`):

- **Migração automática do SQLite para schema 3:** ao abrir um arquivo SQLite do
  schema 2 (`yuzuha_state`) em modo de escrita, o `SQLiteStore` converte os dados
  transacionalmente para tabelas normalizadas (`yuzuha_variables`,
  `yuzuha_cases`, `yuzuha_schedules`, `yuzuha_schedule_history`) e remove o blob
  antigo; versões anteriores da biblioteca não leem bancos já migrados para v3.
  O formato lógico de `State` e `StateBackup` permanece compatível, e a CLI em
  modo somente leitura (`stats`, `backup`, `restore` sem `--apply`) lê tanto v2
  quanto v3 sem modificar o arquivo.
- **`JsonStore` compacto e encerramento:** `JsonStore` agora grava JSON compacto
  por padrão (`pretty: false`; passe `{ pretty: true }` em `JsonStoreOptions` se
  precisar de indentação) e recusa operações após `close()` com `STORE_CLOSED`.
  Se configurar `flushMs > 0` em um `JsonStore` injetado manualmente, chame
  `await store.close()` após `await bot.destroy()` para drenar o último lote.
- **`ctx.cooldown` com `RateLimiter` assíncrono:** com o limitador padrão em
  memória ou qualquer `RateLimiter` síncrono, `ctx.cooldown(...)` permanece
  síncrono; ao injetar um `RateLimiter` assíncrono (ex.: Redis), comandos nativos
  que chamam `ctx.cooldown` diretamente devem usar `await ctx.cooldown(...)`.

```sh
npm install yuzuha@0.5.0
```

### Migrar para 0.4.0

A 0.4.0 é uma release minor compatível na família `0.x`: imports públicos,
gramática do function mode, SDK (`3.3.0`) e schema persistido (`2`) permanecem
inalterados. Considere quatro notas de comportamento e extensão:

- **Classes e catálogo de erros tipados:** falhas de configuração, store e
  transporte agora instanciam `ConfigError`, `StoreError` e `TransportError` —
  todas subclasses de `YuzuhaError`, preservando `instanceof YuzuhaError` e os
  mesmos `code`s listados em `YUZUHA_ERROR_CODES`.
- **Assinatura de `onError`:** `onError(error, ctx, info)` agora recebe um
  terceiro argumento congelado `ErrorReportInfo` (`source`, `event?`, `ctx?`,
  `executionID?`). Callbacks existentes de um ou dois parâmetros continuam
  válidos sem ajustes.
- **Saturação de cooldown (`rateLimits`):** ao atingir `maxCooldowns` (padrão
  `100_000`), `onCooldownCapacity` agora adota `'evict'` por padrão (remove a
  entrada mais próxima do vencimento e registra `rate_limit.evicted`), evitando
  derrubar comandos com `COOLDOWN_CAPACITY`. Para restaurar o lançamento de erro,
  passe `rateLimits: { onCooldownCapacity: 'throw' }`.
- **Rotas REST diretas em mensagens e limites:** `FluxerTransport.edit`,
  `delete` e `react` passam a chamar diretamente os endpoints REST sem
  `fetchMessage` prévio, e `FluxerResources` coletores aceitam `maxBuffer`
  opcional (`CollectMessagesInput`/`CollectReactionsInput`, padrão `1_000`).
  Adaptações customizadas continuam compatíveis. Chamadores de `bot.destroy()`
  podem passar `{ timeoutMs }` opcional para limitar a espera de drenagem.

```sh
npm install yuzuha@0.4.0
```

### Migrar para 0.3.2

A 0.3.2 é aditiva e não exige mudanças em adaptadores: `MessagesResources`
ganhou o método **opcional** `purge?(channelID, { limit, authorID?, include? })`,
que devolve `{ deleted, deletedIDs, via }` — em adaptadores próprios sem ele,
`ctx.resources.messages.purge` fica `undefined` e `ctx.purge` falha com
`NATIVE_UNAVAILABLE`, sem quebrar a implementação existente.
`messages.bulkDelete` aceita um terceiro parâmetro opcional
`{ fallback?: 'each' }`, compatível com implementações anteriores que
ignoram argumentos extras; quem implementa pode aceitar a opção ou
mantê-la sem efeito.

`MemberService.resolveUser` aceita consulta opcional e
`{ default?: 'author' | userID }` — `resolveUser('', { default: 'author' })`
resolve o autor do contexto, inclusive em DMs. `ctx.expire` agenda a
exclusão de mensagens existentes com a mesma validação de `ttlMs` de
`send`/`reply`, e `ctx.purge`/`YuzuhaOptions.emoji` (`bot.emoji`/`ctx.emoji`)
são aditivos. Imports e schema persistido (2) permanecem; não há migração
de dados.

```sh
npm install yuzuha@0.3.2
```

### Migrar para 0.3.1

A 0.3.1 é aditiva com três notas de comportamento: `GuardError` ganhou
`reason` (aditivo, `code` inalterado); `ctx.mod.can*` passou a devolver
`false` quando o alvo não existe (`MEMBER_NOT_FOUND` agora é GuardError);
e `YuzuhaOptions.retry` fica LIGADO por padrão (1 tentativa, 750 ms) só
para falhas transitórias de rede — deletes, edições, reações e envios que
comprovadamente não saíram (falha de conexão), nunca erros de API, e o
404 na retentativa de delete conta como sucesso. Adapters `Resources`
completos devem implementar os novos métodos exigidos:
`users.bannerURL`, `users.resolveBan`, `channels.lock`/`unlock` e a
opção `merge` de `channels.overwrite`.

### Migrar para 0.3.0

As interfaces `Resources` ganharam métodos obrigatórios; quem mantém um adaptador `Resources` próprio precisa implementá-los (veja o CHANGELOG `0.3.0` para a lista).

A 0.3.0 isola o function mode da raiz e transforma `yuzuha/canvas` na API
compatível com `@napi-rs/canvas`. Há três mudanças incompatíveis:

- `yuzuha/canvas` passa a exportar a API napi em processo (`createCanvas`,
  `loadImage`, `registerFonts`, `GlobalFonts` e demais exports do peer). O
  antigo builder de cartões migrou para `yuzuha/canvas/card`: troque
  `import { createCanvas } from 'yuzuha/canvas'` por
  `import { createCard } from 'yuzuha/canvas/card'` e renomeie a chamada.
- Comandos com `code`, eventos de script e plugins com `functions` exigem um
  engine instalado: `new Yuzuha({ ..., engine: functions() })` ou
  `bot.useEngine(functions())` com `functions` importado de `yuzuha/functions`.
  Sem engine, o registro falha com `FUNCTIONS_REQUIRED`. A CLI injeta o engine
  automaticamente, então `yuzuha.config.js` continua igual.
- `bot.runtime`, `bot.enableFunctions()` e `YuzuhaOptions.limits` foram
  removidos. Use `bot.engine` (o `ScriptEngine` instalado), o engine passado nas
  opções e `functions({ limits })` para limites próprios.

O schema persistido permanece em 2 e o SDK em 3.3.0; não há migração de dados.

```sh
npm install yuzuha@0.3.0
```

### Migrar para 0.2.1

A 0.2.1 amplia a paridade nativa com o Fluxer.js. Os subpaths `yuzuha/sdk/*`
espelham `@fluxerjs/core/*` e os pacotes satélites `@fluxerjs/types`, `/rest`,
`/ws`, `/builders`, `/collection` e `/util`, que viram dependências diretas.
`yuzuha/sdk/voice` e `yuzuha/sdk/sharding` reexportam peers opcionais; instale-os
para usar esses caminhos. `@fluxerjs/sharding` declara peer exato em
`@fluxerjs/core` 3.0.0: consumidores precisam de `overrides` apontando o core
fixado, como no manifesto do próprio Yuzuha.

`ctx.resources` ganha quatro áreas novas — `gateway`, `instance`, `self` e
`cache` — e `collectors` ganha os streams `collectMessages`/`collectReactions`.
`messages` ganha `bulkFetch` e `searchAll`. Implementações completas próprias de
`Resources` precisam fornecer as novas áreas; `mockResources` continua aceitando
parciais. O schema persistido permanece em 2 e o SDK em 3.3.0; não há migração
de dados.

```sh
npm install yuzuha@0.2.1
```

### Migrar para 0.2.0

A 0.2.0 acrescenta campos a `Embed` (`url`, `timestamp`, `author`, `footer.iconURL`,
alt text em imagem e miniatura), `allowedMentions`, `tts`, `stickerIds`, `flags` e
`reply` em `Payload`, além de 14 funções de script e a leitura normalizada de embeds
em `$fetchMessage` e `$messages`. Os exports públicos continuam os mesmos.

Há duas mudanças de contrato, por isso a versão é minor na série `0.x`:

- `MessageInfo.embeds` passou a ser obrigatório. Quem implementa `MessagesResources`
  própria deve devolver `embeds` (use `[]` se não houver embeds).
- Objetos de mensagem em script (`$reply`, `$sendMessage`, `$editMessage`) aceitam
  somente as chaves `content`, `embeds`, `tts`, `stickerIds`, `flags` e `allowedMentions`.
  Antes, qualquer objeto virava embed sem validação; agora campos desconhecidos são erro.

Menções só relaxam com a permissão `MentionEveryone` do autor, e TTS exige
`SendTtsMessages`. O padrão continua sem menções e sem ping ao autor respondido.

```sh
npm install yuzuha@0.2.0
```

### Migrar para 0.1.9

A 0.1.9 acrescenta `yuzuha/canvas`, `ctx.canvas` e `bot.contextEvent`, além de
12 funções de script da categoria `canvas`. O pacote continua utilizável sem
Canvas; para renderizar, instale `@napi-rs/canvas@^1.0.13`. Sem o peer, somente
a chamada de renderização falha com `CANVAS_DEPENDENCY`. Sharp continua sendo
opcional e independente. O envio usa `resources.messages.sendBytes` e eventos
sem canal precisam fornecer `channelID` em `ctx.canvas.send`.

`CanvasConfig` pode registrar bytes de assets e fontes TTF/OTF. As respostas
HTTP continuam sujeitas à política e ao limite configurado no bot. Canvas e
transformações Sharp compartilham duas vagas de processo. O schema persistido
permanece em 2 e o SDK em 3.3.0; não há migração de dados.

```sh
npm install yuzuha@0.1.9 @napi-rs/canvas@^1.0.13
```

Veja [CANVAS.md](docs/CANVAS.md) para opções, limites, fontes e exemplos. A
extensão incluída acompanha a versão 0.1.9.

### Migrar para 0.1.8

A 0.1.8 é uma exceção pontual à regra de versões minor para mudanças de
contrato na série 0.x. Embora use numeração patch, requer adaptação de
implementações completas próprias de `Resources` e revisão das autorizações
de comandos. A regra de compatibilidade acima continua valendo para as
próximas versões.

- Acrescente `messages.pinnedPage`, `messages.reactionUsersPage` e
  `threads.member` aos adaptadores completos. Os tipos de retorno são
  `PinnedMessagesPage`, `ReactionUsersPage` e `ThreadMemberDetails`, exportados
  pela raiz. `mockResources` continua aceitando overrides parciais.
- Mutações de emojis/stickers por `ctx.resources.expressions` exigem
  `ManageExpressions` de autor e bot no servidor do contexto. Código confiável
  que precisa operar diretamente com a autoridade do bot continua usando
  `bot.resources` ou `bot.client` explicitamente.
- HTTP recusa credenciais embutidas na URL, corpos GET/HEAD e destinos nas
  redes locais/especiais bloqueadas, incluindo IPv4 mapeado em IPv6. Use
  `Authorization` para autenticação; rede privada exige `allowPrivate: true`
  explícito. Redirects 301/302 preservam PUT/PATCH/DELETE e 303 preserva HEAD;
  cabeçalhos de conteúdo são removidos quando o corpo é descartado.
- As opções de busca recebem validação compartilhada de tipos, IDs, cursores
  e limites. Texto é opcional na API nativa e em `$searchMessagesAdvanced`;
  `$searchMessages` mantém sua assinatura e aceita cursor vazio.
- O catálogo passa a 310 funções. Imports, SDK 3.3.0 e schema 2 permanecem;
  não há migração de dados em disco. As sete bases da CLI são aditivas e não
  reescrevem projetos existentes. A extensão incluída acompanha a versão 0.1.8.

### Migrar para 0.1.7

A distribuição 0.1.7 inclui o conteúdo preparado na 0.1.6 e acrescenta
`yuzuha functions --search <termo>`. A busca combina com os filtros e formatos
existentes sem alterar imports anteriores, schema 2 ou SDK 3.3.0.
A linguagem recebe 18 funções, chegando a 306. `GuildInfo.features` e
`UsersResources.leaveGuild` são opcionais para preservar recursos customizados;
os novos auxiliares do contexto recusam recursos ausentes explicitamente.
O port `Store.queryVariables` também é opcional; memória/JSON mantêm fallback
por snapshot. SQLite cria um índice derivado automaticamente na primeira consulta,
sem alterar schema 2. Prioridade padrão é zero e capacidade compartilhada só é
ativada com `globalConcurrency`. `yuzuha/images` requer instalar Sharp; o restante
da biblioteca continua independente dele. Não há mudanças obrigatórias nos bots
existentes.
As instruções da 0.1.6 abaixo continuam aplicáveis ao atualizar da 0.1.5.

### Migrar para 0.1.6

Imports, schema 2, SDK 3.3.0 e 288 funções permanecem disponíveis. Os serviços do
contexto e seus mapas são inicializados sob demanda; as referências devolvidas
continuam estáveis por contexto. Mensagens ignoradas não criam uma execução.
O sinal de cancelamento pode ser compartilhado entre comandos do mesmo bot;
não dependa de sua identidade para correlacionar execuções: use `executionID`.

`Store.readVariable` é opcional e deve retornar uma cópia isolada, respeitar a
ordenação das transações e avaliar o callback de relógio `now` dentro da leitura,
após aguardar operações anteriores. `undefined` indica
ausente/expirado; `null` continua sendo um valor JSON válido. Não há migração de
disco. SQLite conserva validação do estado completo antes de cada commit.

`yuzuha/music` é um import adicional. Configure `music`/`voice` explicitamente;
o bot encerra os serviços fornecidos e o chamador fecha os nodes Lavalink.
`@fluxerjs/voice` é um peer opcional carregado em `join`. Para áudio Lavalink no
Fluxer, configure `FluxerLavalinkBridge` e instale o plugin `yuzuha-audio` fornecido
pelo Yuzuha no servidor; veja [MUSIC.md](docs/MUSIC.md).
Não há wrappers de música no function mode nesta versão.

Benchmarks agora exigem a versão exata do Node e o mesmo modo de GC, suíte e
carga. Relatórios de outro runtime devem ser executados novamente antes de comparar.

### Migrar para 0.1.5

Imports, argumentos posicionais e comandos existentes continuam disponíveis.
Flags são interpretadas somente em comandos que as declaram. Grupos de
subcomandos não declaram argumentos ou flags próprios; a folha define sua entrada.
Permissões, checks, middleware e demais restrições dos grupos continuam valendo
nos filhos. Veja o contrato em [NATIVE.md](docs/NATIVE.md).

O scaffold agora declara a versão npm do Yuzuha. Para desenvolver contra a
instalação que executa a CLI, use `init --local`. Projetos já gerados conservam
suas dependências; a atualização não reescreve projetos consumidores.
O schema de persistência permanece em 2 e o SDK em 3.3.0.

### Migrar para 0.1.4

O schema persistido continua em 2. Cron, timezone, missedRun e retryJitter são
campos opcionais das tarefas; stores próprios devem preservá-los. Backup usa um
envelope separado `yuzuha-state` versão 1, validado antes de qualquer gravação.
`StateMaintenance.restore` exige política `replace` ou `merge` e simula por
padrão; passe `dryRun: false` ou `data restore --apply` para confirmar a alteração.
Pare e drene o scheduler antes de backup/restore de tarefas em execução.

Implementações próprias de `Resources` precisam acrescentar `messages.preload`,
`expressions.createEmojisBulk` e `webhooks.fetch`, além de `RoleInfo.managed`.
`transport.member(guildID, userID, channelID)` precisa resolver permissões locais
em qualquer canal do servidor, inclusive categorias. O adaptador do SDK 3.3.0
usa `false` quando o campo `managed` não está disponível no SDK; essa limitação
não permite afirmar proteção completa de cargos gerenciados remotamente.

Mutações de cargos/canais e operações de webhooks pelo contexto agora exigem as
permissões do autor e do bot, com hierarquia e escopo aplicáveis. Comandos que antes
usavam apenas a autoridade do bot podem receber `GuardError`. Use `ctx.resources`
para a autorização compartilhada. `bot.resources` e `bot.client` permanecem APIs
de código nativo confiável com a autoridade do bot.

`ScriptEventDefinition` é separado de comandos. Em eventos, `ctx.event` contém
os dados disponíveis; eventos parciais ou de exclusão não oferecem uma mensagem
para reply. Defina um canal de saída quando necessário e um `actorID` explícito
somente quando o código confiável precisar escolher outro autor. Não há promoção
automática para a identidade do bot. Veja [EVENTS.md](docs/EVENTS.md).

Políticas `command.http` só restringem a política global; configurações inválidas
são recusadas no registro. O timeout do streaming permanece ativo até o corpo
terminar ou ser cancelado. Código nativo deve consumir ou cancelar o corpo de
`stream`. Consulte [HTTP.md](docs/HTTP.md), [SCHEDULER.md](docs/SCHEDULER.md) e
[CLI.md](docs/CLI.md) para limites e formatos novos.

### Migrar para 0.1.3

Schema 2 anterior continua legível. Os campos opcionais `variableExpirations` e
`scheduleHistory` guardam TTL e histórico; não remova esses campos ao escrever um
store próprio. `set` sem TTL mantém o comportamento persistente; `update` preserva
o prazo de valores vivos. `userFor` é explícito e exige contexto de servidor.

Implementações próprias de `Resources` precisam acrescentar `users.profile`,
`users.guildCounts`, `users.channelCounts`, `threads.active` e `threads.archived`.
Collectors aceitam `AbortSignal` opcional; o transporte passa a receber as ações
`move`, `mute` e `deafen`, as opções de voz no sexto argumento de `moderate` e
um canal opcional em `member` para verificar permissões efetivas. Adapte esses
contratos antes de habilitar os novos comandos. `mockResources` continua
permitindo mocks parciais. Os ports brutos mantêm a autoridade do bot; prefira
`ctx.mod` para autorização do autor e casos.

`destroy` agora cancela HTTP/collectors do contexto e aguarda também o scheduler.
Callbacks próprios do scheduler recebem `signal` como segundo argumento;
callbacks antigos que ignoram esse argumento continuam válidos. Use `stop()`
seguido de `await drain()` ao gerenciar uma instância fora do bot. Cancelamento
é cooperativo e não desfaz efeitos já confirmados.

O histórico retém 1000 execuções por padrão. Reexecução manual usa o ID da
execução com falha, cria uma tarefa nova e recusa guards/efeitos de moderação.
Os catálogos do editor são JSON declarativo configurado em
`yuzuha.functionCatalogs`; não são imports de plugins. Veja
[STORAGE.md](docs/STORAGE.md), [NATIVE.md](docs/NATIVE.md) e
[EDITOR.md](docs/EDITOR.md).

### Migrar para 0.1.2

Os imports existentes e o schema 2 continuam válidos. Implementações próprias
de `Resources` precisam fornecer os novos métodos das áreas de mensagens,
usuários, threads, convites e expressões. Mocks podem usar implementações parciais
com `mockResources`. A extensão tem a mesma versão numérica da biblioteca e
continua incluída no pacote.

Operações de agendamento em script agora respeitam autor e servidor; um ID de
outro escopo retorna `false`. Tarefas em execução recusam edição/pausa/retomada.
Falhas de comandos passam a receber retry conforme a política; guards e
moderação já aplicada são terminais. Revise comandos agendados com efeitos
externos para idempotência. Veja [NATIVE.md](docs/NATIVE.md) e
[EDITOR.md](docs/EDITOR.md).

### Procedimento

1. Atualize `package.json` e regenere `package-lock.json` para a mesma versão.
2. Atualize o [changelog](CHANGELOG.md) nos dois idiomas com a mesma versão e data.
3. Atualize migração, cobertura e documentação quando o contrato mudar.
4. Rode `npm run check` e `npm run smoke:package` e registre a evidência.
5. Inspecione `npm pack --dry-run` para conferir a distribuição.

A CLI lê a versão do manifest; não mantenha um número paralelo no código.
`npm run check:docs` verifica links locais e a correspondência entre manifest,
lockfile e título do changelog.

Atualizar estes arquivos prepara a versão local. Publicação npm, criação de tag
e release remota são operações separadas e exigem instrução explícita.
