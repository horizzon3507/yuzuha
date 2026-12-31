# Cobertura e compatibilidade

Referência fixada: **@fluxerjs/core 3.5.0**, instalada e inspecionada nesta entrega.
Fontes primárias: [repositório Fluxer.js](https://github.com/fluxerjs/core) e
[documentação](https://fluxer.js.org). O Yuzuha é um projeto independente.

O produto é o framework nativo sobre o Fluxer.js. A coluna de function mode é
opcional e cobre comandos escritos na sintaxe `$função[argumentos]` do
Yuzuha. Os dois modos usam o mesmo contexto e os mesmos serviços.

## O que significa paridade

A matriz do SDK classifica **1.001 dos 1.001 itens no escopo** entre 1.945 IDs.
São 465 mapeamentos diretos, 536 equivalências, 944 exclusões e zero IDs
pendentes. O registro tem **513 funções canônicas**.
O [cliente HTTP](FLUXER-API.md) tem escopo e testes próprios.
Essas contagens não medem cada argumento, resposta ou permissão.

A [matriz automática](PARITY-MATRIX.md) inventaria os exports (inclusive tipos),
membros próprios não privados de classes e eventos dos contratos `*Events` de
`@fluxerjs/core`, `builders`, `types`, `voice`, `sharding`, `sharding-redis`,
`rest`, `ws`, `collection` e `util`. Membros herdados constam no export de origem. Reexports
em pacotes diferentes têm IDs diferentes e contam em separado.

A fonte de cobertura é `scripts/parity/{pure,resources,entities,events,voice}.jsonl`:
um objeto JSON por linha, identificado por `@pacote#Export.membro`,
`@pacote#Export.static:membro` ou `@pacote#ContratoEvents:evento`. Cada ID tem
`area`, `status` e `note`, mais:

| Status | Campos e significado |
|---|---|
| `function` | `functions`: nomes `$...` registrados que alcançam a operação |
| `equivalent` | `functions`: composição existente; `note` explica a equivalência, sem exigir objetos mutáveis SDK |
| `excluded` | `reason`: internal, credentials, lifecycle, eval, raw-transport ou data-only |
| `pending` | `area`: pure, resources, entities, events ou voice; implementação segura ainda ausente |

**Function-mode safe coverage** = `(function + equivalent) / (function +
equivalent + pending) × 100`. Tipos apagados, identidades de classes e exclusões
não entram no denominador. Constantes de runtime não são automaticamente
data-only: precisam de acesso por função ou ficam pending. A porcentagem mede
operações/linhas, não testes nem completude de parâmetros opcionais.

Excluímos login/destroy/emit, construtores/fábricas de instâncias e iteradores,
`_patch`, campos privados/internos, raw ws/REST/Routes, broadcastEval/eval e
credenciais/segredos sudo em scripts. Dados públicos de entidades não são
excluídos só por falta de normalização: ficam pending. Eventos com dados
sensíveis exigem redação explícita; autenticação WebAuthn é excluída.
JS/TS confiável mantém o acesso ao SDK, sem ampliar a autoridade dos scripts.

Nas entidades, `Guild.delete` e `GuildManager.delete` ficam excluídos por
`lifecycle`: destruir um servidor é irreversível e excede a autoridade do script.
`UserManager.sweep` fica em `internal`, como manutenção do cache nativo.
`DMChannel.purgeMessages` fica em `credentials`: no SDK 3.5.0 só opera em
anotações pessoais (tipo 999), dependentes de sessão de usuário. O recurso
autorizado já recusa esse canal; não expomos sessão/sudo para contornar isso.
`$bulkDeleteMyMessages` usa em vez disso exclusão limitada às mensagens do bot
em janela de até 100 mensagens no servidor, com ManageMessages de autor e bot.

`npm run check` rejeita ID sem classificação, duplicado ou obsoleto, status/área/
motivo inválido, função inexistente e evento marcado coberto sem adaptação.
Pending é permitido durante o desenvolvimento. O gate obrigatório da release é
`node scripts/parity-matrix.mjs --check --release`, que exige **zero pending**.
`scripts/parity-areas.json` e `scripts/parity-equivalents.json` preservam o
catálogo nativo histórico; não são fonte de cobertura semântica de scripts.

### Adicionar uma função e atualizar o contrato

1. Escolha o ID pending no JSONL da área e defina argumentos, retorno,
   contexto parcial/DM, autorização, limites, cancelamento e falhas parciais.
2. Use `defineFunctions` em `src/functions/builtins/*.ts`; inclua novo módulo em
   `src/functions/builtins/index.ts`. Reutilize `ctx.resources`/serviços; se faltar
   operação, amplie port, adaptador, autorização e mocks, não o acesso cru ao SDK.
3. Teste offline caminho normal, vazio, erro e negação de permissão; moderação
   também testa autor/bot/hierarquia/falha parcial. Eventos requerem adaptação
   em `src/framework/script-events.ts` e contexto normalizado, não só `$eventName`.
4. Altere **a linha existente** para `function` ou `equivalent`, liste nomes
   `$...` e explique a rota/composição em `note`. Acrescente uma linha somente
   para ID novo. Não duplique IDs nem reordene arquivos: PRs paralelos editam
   apenas sua área. Exclusões novas exigem revisão da justificativa.
5. Rode `npm run docs:generate` e `npm run check`; para mudança de pacote/CLI,
   também `npm run smoke:package`. Não edite a matriz gerada à mão.

`yuzuha/sdk` executa `export * from '@fluxerjs/core'` e preserva os exports
públicos da raiz do pacote e seus tipos. `bot.client` é uma instância real de
`Client`; `SDK` na raiz do Yuzuha é um namespace do mesmo pacote. O acesso nativo
não é uma reprodução parcial do client.

Os subpaths do pacote e os pacotes satélites do monorepo também são espelhados:
`yuzuha/sdk/client`, `yuzuha/sdk/errors`, `yuzuha/sdk/message`,
`yuzuha/sdk/cluster` e `yuzuha/sdk/internal` equivalem a `@fluxerjs/core/*`;
`yuzuha/sdk/types`, `yuzuha/sdk/types/routes`, `yuzuha/sdk/rest`,
`yuzuha/sdk/rest/request-manager`, `yuzuha/sdk/ws`, `yuzuha/sdk/builders`,
`yuzuha/sdk/collection` e `yuzuha/sdk/util` reexportam os pacotes homônimos, que
passam a ser dependências diretas do Yuzuha. `yuzuha/sdk/voice` e
`yuzuha/sdk/sharding` reexportam os pacotes opcionais homônimos, exigindo o peer
instalado. O teste de consumidor compara os exports de cada subpath `yuzuha/sdk*`
aos do pacote correspondente instalado.

O peer exato de `@fluxerjs/sharding` é `@fluxerjs/core` 3.5.0.
`node scripts/sdk-contracts.mjs` compara os símbolos TypeScript dos 17 pontos de
entrada ESM. Passe o caminho de outro checkout com as dependências instaladas
para listar declarações novas, alteradas e removidas, incluindo sobrecargas.

| Área | JS/TS pelo client/SDK | Function mode |
|---|---|---|
| Gateway, conexão, heartbeat e reconexão | Herdado do SDK; `ctx.resources.gateway.fetchMembers` aguarda chunks de membros e os pedidos brutos (`request*`, assinatura de threads, envio por shard) seguem pelo mesmo recurso | Via inicialização do bot |
| Eventos | `bot.on/once/off`, `bot.event`, `bot.contextEvent` (qualquer `ClientEventName` com `EventContext` e `adaptClientEvent`), `bot.scriptEvent` e `bot.client.on` | Todo evento seguro do SDK, com payload redigido em `$eventData`; `debug` e WebAuthn só no modo nativo |
| Mensagens e replies | API completa do SDK | reply, sendMessage, editMessage, deleteMessage, fetchMessage, messages com cursores, pin/unpin, pinnedMessagesPage, dm, forward, searchMessages, searchMessagesAdvanced e preloadMessages |
| Reações e collectors | API do SDK; `awaitMessage`, `awaitReaction` e streams `collectMessages`/`collectReactions` como `AsyncIterable` com `filter` síncrono e metadados completos de `IncomingMessage` | react, removeReaction, clearReactions, reactionUsers, reactionUsersPage, awaitMessage, awaitReaction, confirm e lotes declarativos collectMessages/collectReactions |
| Embeds e anexos | Builders do SDK, sendBytes e sendAttachments | Embeds completos (autor, link, data, campos, alt text e rodapé com ícone), até 10 embeds, opções de envio com autorização, anexos URL/base64 e múltiplos anexos; leitura normalizada em `$fetchMessage` |
| Membros, cargos, canais e permissões | API do SDK e `ctx.members` | User/member, perfil completo, contagens ao vivo, nickname, roles, canais de link, avisos, posição, categorias e overwrites |
| Ban, kick, timeout, unban e moderação de voz | SDK + `ctx.mod` e `ctx.moderate` | Versões simples e mod* com casos, incluindo move/mute/deafen |
| Servidor, convites, webhooks e expressões | API do SDK e auxiliares autorizados | guildFeatures, leaveGuild, editGuild, convites/vanity, clonagem e mutações de emojis/stickers, createEmojisBulk; CRUD e envio de webhooks |
| Threads e fóruns | API do SDK | Criação, edição, busca, posts, membros, threadMember e listagens ativas/arquivadas com paginação |
| Presença | `bot.setPresence`, `bot.rotatePresence`, `users.setPresence` (`PresenceInput` com `activities[]`, `customStatus` e `afk`) e `client.user.setPresence` | setPresence, setStatus e setActivity |
| Cache e presença | `ctx.resources.cache` (estatísticas, limites e limpezas), `cacheSweepers` periódicos (`messages`, `members`, `users`) e opções do SDK | cacheStats, sweepCache, cascadeCache e evictCachedChannel, somente para donos do bot |
| Usuário autenticado | `ctx.resources.self` (fetch, guilds, saída e limpeza com verificação sudo) | selfUser, selfGuilds, selfLeaveGuild e deleteMyMessages sem aceitar segredos sudo; setPresence, setStatus, setActivity e leaveGuild |
| Instância e aplicação | `ctx.resources.instance` (describe, gatewayInfo, application, oauthApplications, metadados de emoji/sticker, resolveEmoji); `discovery` em `YuzuhaOptions`/`defineConfig`, `Yuzuha.fromDiscovery`, `Client.fromDiscovery` e client injetado | instanceInfo, gatewayInfo, applicationInfo e oauthApplications para donos do bot, sem clientSecret; emojiMetadata, stickerMetadata e resolveEmoji |
| Áudio em voz | `bot.voiceStates` / `ctx.voiceStates` (`VoiceStateTracker`) para estados de voz; `FluxerVoice` sobre `@fluxerjs/voice` opcional; Lavalink v4 com plugin de áudio, `FluxerLavalinkBridge`, filas editáveis e recuperação em `yuzuha/music` | `$voiceState`, `$voiceMembers`, `$voiceJoin` e controles de voz; `$musicPlay`, `$musicSearch`, fila, pausa, seek e filtros declarativos com autorização; mídia bruta permanece nativa. Veja [Música e voz](MUSIC.md) |
| Sharding | `bot.shard`, `ctx.shard`, `shardIdForGuild`, scheduler líder por padrão e `yuzuha/sdk/sharding` sobre `@fluxerjs/sharding` (peer opcional) | shardInfo, shardIdForGuild, botReadiness e gatewayStatus; somente consultas |
| Cluster/subpaths | `YuzuhaCluster` e `YuzuhaClusterEvents` sobre `ClientCluster`; `yuzuha/sdk/cluster` e demais subpaths `yuzuha/sdk/*` espelham `@fluxerjs/core/*` e os pacotes satélites | clusterInfo para donos do bot, sem controle de processos |
| Estado e casos | `ctx.data`, TTL, userFor, transaction entre chaves e stores | Variáveis, TTL, incrementos, listas, casos e dataTransaction com operações declarativas |
| Agendamentos | `ctx.scheduler`, cron/fusos, concorrência limitada, histórico, heartbeat e controles | schedule, scheduleEvery, scheduleCron, controles, histórico, reexecução e retry com jitter |
| HTTP | `request`, `requestBytes`, `stream`, `multipart`, `withPolicy` e cancelamento | `$http`, `$httpJson`, `$httpMultipart` e download de imagens com política de rede por comando |
| CLI, plugins, comandos e middleware | Recursos próprios do Yuzuha; lint/catálogos/cenários e manutenção de dados | 513 funções canônicas; comandos e eventos de script |
| Composição de cartões | `ctx.canvas`, `yuzuha/canvas` (napi em processo) e `yuzuha/canvas/card` (builder isolado), com peer opcional `@napi-rs/canvas`; envio pelo contexto | 12 funções `$canvas*` para cenas privadas por execução; envio sem retorno automático |

A camada nativa do Yuzuha — o caminho principal — acrescenta schemas de argumentos
e flags com inferência, subcomandos, ajuda detalhada, checks e middleware por comando, eventos com encaminhamento de
erros e plugins que agrupam comandos e eventos. Os mesmos contratos de recursos atendem scripts
e comandos nativos, e `ctx.scheduler`/`ctx.http` expõem agendamento e rede sem
duplicar regras. Veja o [guia nativo](NATIVE.md) e o
[inventário de lacunas](functions/FUNCTION-GAPS.md), que separa wrappers ausentes de
recursos já acessíveis no SDK.

Canvas é um módulo de composição com builder, imagens, texto e formas. Ele não
transforma imagens existentes como `yuzuha/images`/Sharp: use [CANVAS.md](CANVAS.md)
para criar cartões e [IMAGES.md](IMAGES.md) para redimensionar, converter ou
aplicar transformações a bytes de imagem.

`createTestBot`, em `yuzuha/testing`, facilita testes nativos sobre mocks com
relógio controlável; não conecta ao gateway. Os cenários JSON de `yuzuha test`
continuam sendo um formato declarativo para scripts. Os projetos de `init`
incluem um teste nativo e usam a dependência npm por padrão (`--local` é explícito).

O lockfile registra a árvore exata. Ao atualizar o SDK, rode os testes de tipos,
do adaptador, de consumidores JS/TS e de paridade de exports antes de alterar esta tabela.

## Autorização dos recursos de contexto

Mutações de `ctx.resources.roles`, `channels`, `webhooks` e `expressions` passam pelo mesmo
serviço em comandos JS/TS e em scripts. Cargos exigem `ManageRoles` de autor e bot,
hierarquia sobre o cargo e o membro, proteção de `@everyone` e metadado
`managed: false` conhecido. Permissões concedidas por cargo ou overwrite devem
estar disponíveis para ambos os atores. O SDK 3.5.0 não expõe um sinal de cargo
gerenciado em `Role`/`APIRole`; o adaptador informa `false` quando esse campo está
ausente. Recursos customizados precisam informar esse booleano explicitamente.

Canais e categorias devem pertencer ao servidor do contexto. Edição, remoção,
slowmode, posição e categoria exigem `ManageChannels` efetivo no canal; criação
em categoria verifica as permissões dessa categoria. Overwrites exigem
`ManageRoles` local, resolução do alvo no servidor e hierarquia. Permissões
locais vêm de `transport.member(guildID, userID, channelID)`.

Criação, listagem, consulta, envio, leitura de mensagem (`fetchMessage`), edição e exclusão de webhooks exigem
`ManageWebhooks` efetivo para autor e bot no canal do webhook; quando `webhooks.edit`
move o webhook para outro `channelID`, ambos também precisam de `ManageWebhooks`
efetivo no canal de destino do mesmo servidor. Mesmo com token,
o webhook precisa ser consultável pela autenticação do bot e pertencer ao
servidor atual. `users.auditLogs` exige `ViewAuditLog` de autor e bot no
servidor atual e valida filtros/cursores antes de consultar o port. Criação, edição, exclusão e clonagem de emojis/stickers exigem
`ManageExpressions` de autor e bot no servidor atual. `$createEmoji` verifica
ambos antes do download, e o contexto revalida antes da mutação.
`bot.resources` e `bot.client` preservam a autoridade direta do
SDK; seu uso é uma decisão explícita do código nativo confiável.

Em scripts, `$fetchWebhookMessage`, `$editWebhookMessage` e
`$deleteWebhookMessage` obtêm o token pelo recurso autorizado; não aceitam
nem retornam o token. Uma thread explícita precisa pertencer ao canal do webhook
e também exige `ManageWebhooks` de autor e bot. Edições de texto não interpretam
menções. `$deleteMyMessages` exige dono do bot e `ManageMessages` de ambos no
servidor atual. Se a instância exigir verificação sudo, a requisição falha:
scripts não podem informar senha, MFA ou WebAuthn.

Pedidos de membros pelo gateway exigem `ManageGuild` de autor e bot e
limitam a resposta pretendida a 100 membros. Pedidos por canal e de não lidos
validam servidor, visibilidade e, para não lidos, histórico do canal e dos
posts. `$subscribeThreads` também exige dono do bot. `$collectMessages` e
`$collectReactions` operam no canal atual com filtros declarativos, até 20
itens e 30 segundos por chamada; não retornam objetos brutos do SDK.

`messages.preload` recebe de 1 a 100 IDs e retorna a última mensagem normalizada
por canal, ou `null`. `expressions.createEmojisBulk` recebe de 1 a 50 imagens em
base64, limitadas a 10 MB decodificados no total, e preserva as listas `success`
e `failed` do SDK. No contexto, a criação em lote exige `ManageExpressions` de
ambos os atores. Os lotes são validados por inteiro antes da chamada ao SDK.

## Contratos do function mode

O parser e o runtime são implementações do Yuzuha. Cada função tem assinatura,
retorno e limites próprios, publicados na referência gerada:

- Usa `$função[argumento;argumento]`, funções aninhadas e texto interpolado.
- Inclui funções de contexto e autorização: `$reply`, `$username`, `$onlyIf`, `$onlyPerms`,
  `$mentioned`, `$message`, `$let`, `$get`, `$ban`.
- O contrato de cada função é o do catálogo do Yuzuha; nomes iguais em outras linguagens não garantem equivalência.
- Usa `$if[condição;então;senão]`, sem blocos `$endif` nesta versão.
- Não executa JavaScript embutido em scripts; funções JS são registradas explicitamente.
- Comandos de aplicação, modais e componentes interativos dependem de suporte no Fluxer e não estão implementados nesta versão.
- `mentioned` é 1-based; `message` e `messageSlice` são 0-based.
- Embeds recebem partes separadas por `;`, preservando objetos tipados.
- Moderação simples também verifica permissões e hierarquia; funções `mod*`
  acrescentam casos e definem `$caseID`.

As leituras por propriedade de `$user`, `$member`, `$guild` e `$channel` aceitam
somente campos públicos normalizados. Propriedades desconhecidas geram erro com
a lista válida; `null` e campos ausentes retornam texto vazio, objetos e arrays
retornam JSON. `$channel` restringe a leitura ao servidor atual ou à própria DM.
`$threadInfo[propriedade;thread]` segue a mesma convenção no servidor atual,
incluindo tags, arquivamento, contagens e associação do bot.

Ao adaptar um script, revise cada chamada na referência gerada em
[FUNCTIONS.md](functions/FUNCTIONS.md). Use a matriz acima para separar funções de script
dos recursos acessíveis pelo SDK nativo.

## Extensões opcionais e ferramentas

Música na 0.1.6 reúne `FluxerVoice`, o protocolo de controle Lavalink v4 e
`FluxerLavalinkBridge`. O plugin `yuzuha-audio` do Yuzuha fornece a saída de
áudio no servidor; a ponte a publica pelo SDK do Fluxer. A integração local usa
Lavalink/plugin/decoder reais e áudio sintético, com publicação LiveKit simulada.
`MusicVoiceAdapter` permanece como alternativa para servidores que implementem
outro transporte compatível. Veja [MUSIC.md](MUSIC.md).

A extensão VS Code oferece autocomplete, hover, assinatura, diagnósticos e
catálogos JSON de plugins; os auxiliares ficam em `yuzuha/tooling`.
Logs opcionais e correlação estão em [OBSERVABILITY.md](OBSERVABILITY.md).
A CLI inclui lint textual, exportação de catálogos e cenários JSON offline.
O scheduler e a rede têm guias próprios em [SCHEDULER.md](SCHEDULER.md) e
[HTTP.md](HTTP.md); estatísticas, limpeza, backups e restauração estão em
[STORAGE.md](STORAGE.md). Ferramentas de migração continuam fora desta versão.
Valide a integração ao vivo em
um servidor de teste antes de distribuir um bot para produção.

`yuzuha/images` oferece transformações opcionais com Sharp; `yuzuha/canvas`
oferece composição opcional com `@napi-rs/canvas`. Shards são expostos em
`bot.shard` e `ctx.shard`, com supervisão de processos pelo peer opcional
`@fluxerjs/sharding`, e múltiplos bots de tokens distintos no mesmo processo são
supervisionados por `YuzuhaCluster`. Veja [IMAGES.md](IMAGES.md) e a [auditoria de integrações](INTEGRATIONS.md).

A CLI também gera sete bases nativas JS/TS com testes offline específicos;
`templates` lista as opções sem configuração. Esses comandos de bot não são
novos wrappers de script nem ampliam a paridade do SDK. Veja [BOT-BASES.md](BOT-BASES.md).
