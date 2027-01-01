# Changelog

O Yuzuha segue [Semantic Versioning](https://semver.org/) e
[Keep a Changelog](https://keepachangelog.com/). Biblioteca, SDK reexportado e CLI
são entregues no mesmo pacote npm.

<details>
<summary>Para saber mais sobre o versionamento, expanda aqui.</summary>

O pacote, a CLI, os títulos do changelog e as novas tags Git usam a mesma
versão SemVer, sem prefixo. As tags anteriores a `0.10.0` mantêm o nome original.

Cada entrada usa `## X.Y.Z · DD/MM/YYYY`, um resumo e a lista de mudanças.
A série `0.x` está em desenvolvimento inicial. Atualizar o histórico não publica
o pacote nem cria uma tag. Consulte a [política de versões](VERSIONING.md).

</details>

## 0.10.0 · 01/01/2027

A Yuzuha integra o Fluxer.js 3.5.0 e oferece dois clientes HTTP tipados.
O function mode passa de 471 para 513 funções.

- `yuzuha/api` usa o cliente do bot para 183 operações. `yuzuha/api/full` cobre
  os 492 contratos da API e valida as requisições e respostas por padrão.
- Scripts têm funções para palcos, enquetes, sons, convites e webhooks.
  A [matriz HTTP](docs/HTTP-MATRIX.md) relaciona 173 operações de bot a funções.
- **Mudança incompatível.** `$webhooks` e `$createWebhook` deixam de retornar
  tokens. Mantenha a credencial no adaptador nativo. Revise também as
  [permissões de convites e webhooks](docs/FLUXER-API.md).
- O bot compartilha a inicialização entre chamadas simultâneas e respeita
  pedidos de encerramento durante a preparação.
- O cache de membros descarta leituras invalidadas durante a consulta.
  As consultas de variáveis copiam apenas a página solicitada.

## 0.9.1 · 18/12/2026

O editor analisa arquivos com muitos scripts mais rápido e a ajuda padrão
responde mais rápido em bots com muitos subcomandos.

- Corrige avisos de funções desconhecidas quando strings JavaScript ou TypeScript
  contêm `\X24` ou `\U0024` em vez dos escapes válidos `\x24` ou `\u0024`.
- Mantém a ordem dos comandos, os aliases e a visibilidade na ajuda.
- Atualiza o link da documentação para [yuzuha.js.org](https://yuzuha.js.org/).

## 0.9.0 · 02/12/2026

Fluxer.js 3.4.0 com paridade ampliada, bootstrap opcional para composição de
bots, configuração aninhada compatível, integração de sharding com entrypoints
`src/index`, website estático compatível com js.org, documentação navegável e
relicenciamento para Apache 2.0 — a atualização da biblioteca Yuzuha foi
preparada em 02/12/2026 (0.9.0).

**Notas de comportamento**
- A licença do pacote e da extensão de editor muda de MIT para Apache 2.0.
  Revise avisos de copyright, redistribuição e compliance antes de publicar ou
  incorporar esta versão.
- O SDK fixado muda de 3.3.0 para 3.4.0. A série 3.4.0 passa a usar os
  endpoints hospedados de fluxer.com por padrão, exige campos novos em alguns
  tipos de API e valida IDs em resolve/fetch de managers; instâncias
  auto-hospedadas devem continuar usando `discovery`/`clientOptions`.
- `LimitedCollection` do SDK passa a promover entradas lidas/atualizadas como
  LRU quando limitada. Coleções e caches que dependiam da ordem de inserção
  devem ser revistos.
- `bootstrap()` e `config: {...}` são aditivos e compatíveis: configs planas com
  `defineConfig()` continuam aceitas. Gramática do function mode e schema
  persistido não mudam.

- **Bootstrap e configuração aninhada:** `bootstrap()` cria o bot, executa
  `setup` e prepara comandos para CLI ou login explícito; a CLI aceita instância
  exportada de `src/index`, além de `yuzuha.config`, e organiza opções de
  comportamento sob `config` sem remover o formato plano.
- **Sharding no fluxo de bootstrap:** `yuzuha run --shards` descobre
  `src/index` e reutiliza a instância preparada em cada processo filho,
  carregando comandos uma única vez antes de anexar `ShardClientUtil` e logar.
- **Website e documentação estática:** novo site sem dependências de build em
  `website/`, pronto para GitHub Pages e `yuzuha.js.org`, com instalação por
  npm/pnpm/yarn/bun, botão Adotar, navegação própria e artefato publicado por
  GitHub Actions.
- **Documentação navegável:** os Markdowns de `docs/` passam a gerar páginas
  internas com sidebar, links e âncoras reescritos, TOC por página e histórico
  integrado de changelog/versionamento.
- **Interface bilíngue e tema do website:** landing e documentação têm
  versões em português e inglês, idioma inicial conforme navegador/sistema com
  escolha persistida, troca PT/EN no mesmo local sem recarregar e seletor de
  tema no footer com os modos System, Dark e Light.
- **Fluxer.js 3.4.0 e paridade ampliada:** todos os pacotes fixados sobem para
  3.4.0; `yuzuha/sdk/sharding-redis` espelha o novo peer opcional; a cobertura
  segura chega a 957/957 itens (100,00%, zero pending) em 1.874 itens de
  inventário, com 471 funções canônicas.
- **Novas operações 3.4.0:** crosspost e origem de crosspost, seguidores de
  canais de anúncio, origem de emojis/stickers, categorias e busca de discovery,
  experimentos, badges da instância, renovação de URLs de anexos e dados de
  posts entram no function mode com guards e validação.
- **Eventos e entidades 3.4.0:** `guildHealthUpdate`, `voiceSignal` e
  `operatorPassUpdate` são aceitos como eventos de script com payloads redigidos;
  `Role.icon`, `VoiceChannel.rtcP2p` e estados `partial` de usuário, servidor e
  canal entram na normalização autorizada.
- **Referência individual de funções:** as 471 funções do function mode ganham
  páginas próprias, 27 categorias navegáveis e links diretos a partir da
  referência gerada, sem backend ou serviço externo obrigatório.
- **Licença Apache 2.0:** `LICENSE`, metadados do pacote, extensão VS Code,
  README, documentação e website passam a declarar Apache 2.0 com copyright da
  horyworks.

## 0.8.0 · 19/11/2026

Paridade segura do SDK no function mode, 459 funções, eventos redigidos,
controles de voz e música e menor custo de despacho, execução de scripts e
persistência — a atualização da biblioteca Yuzuha foi preparada em 19/11/2026
(0.8.0).

**Notas de comportamento**
- Paridade significa toda operação segura alcançável por funções, com exclusões
  documentadas; não autoriza login/destroy/emit, eval, internals, iteradores,
  transporte cru, Routes ou credenciais/sudo em scripts. O inventário cobre nove
  pacotes do SDK: 934/934 itens seguros, 100,00% e zero pending.
- Operações administrativas de instância, cache, self, gateway e diagnóstico
  exigem autorização compartilhada e, quando aplicável, dono do bot. Eventos
  normalizam/redigem payloads; debug e WebAuthn não são eventos de script.
  O SDK continua em 3.3.0 e o schema persistido do SQLiteStore permanece em 3.

- **Contrato semântico de paridade (#107):** classificações explícitas function,
  equivalent, excluded e pending em JSONL por área, sem inferência por nomes;
  inventário de core/builders/types e voice/sharding/rest/ws/collection/util,
  porcentagem de cobertura segura, validação de IDs e funções, gate de release
  com zero pending e receita para manter os mapeamentos.
- **Persistência e testes Node 22 (#111):** escritas pontuais atômicas de
  variáveis e casos no SQLite, com validação, rollback e fallback para stores
  próprios; benchmarks com estados grandes e comparações registradas;
  testes de timers de JsonStore, heartbeat/leases e gateway deixam de depender
  de timers sem referência ou de tempo real para manter a execução viva.
- **Despacho nativo e de funções (#106):** tokenização de argumentos entre
  aspas/escapes com menos alocações, preservando apóstrofos, whitespace e
  gramática existente, com novos testes e benchmarks de entradas longas.
- **Runtime de scripts (#108):** resultados escalares síncronos sem passagem
  assíncrona desnecessária, reutilização de serialização já validada na
  interpolação, estado privado de canvas por execução e varredura de texto sem
  trim; comparação de condições mantém o caminho curto, com testes de limites,
  erros e cancelamento e benchmarks de workloads tipados.
- **Operações puras (#110):** CDN, URLs de convite, constantes, flags/bitfields,
  Snowflake, parsing/formatação, erros, helpers de instância/cache e coleções
  por valores limitados; documentação de SDK values, sem instâncias mutáveis,
  callbacks JavaScript ou acesso REST arbitrário.
- **Recursos de contexto (#112):** funções autorizadas de instância/aplicação,
  cache, self sem segredos sudo, gateway aguardável, mensagens de webhook,
  coletores limitados e snapshots de shard/cluster; diagnósticos de prontidão e
  gateway, normalização de dados e restrições administrativas.
- **Entidades (#114):** leitura normalizada ampliada de guild, usuário, membro,
  canal, mensagem, thread, convite, cargo e webhook; discovery, transferência de
  dono, posições de cargos/canais, stickers em lote, grupos de DM, read-state,
  pins e self settings de threads, preservando guards, hierarquia, contexto
  parcial e falhas de lote. Exclusões de lifecycle/sessão permanecem explícitas.
- **Eventos de script (#109):** cobertura dos eventos seguros de ClientEvents,
  com ator/canal, payload imutável e redigido em `$eventData`, remoção simétrica
  de listeners e documentação de contextos sem mensagem; debug e credenciais
  WebAuthn ficam apenas no modo nativo.
- **Voz e música (#113):** funções de estados/participantes, entrada/saída e
  reprodução autorizada por adaptadores opcionais; busca, fila e controles de
  música, seis eventos de voz normalizados, limpeza de listeners e integração
  ao contexto sem expor áudio bruto, sessão ou processos.

## 0.7.0 · 17/11/2026

Sharding nativo na biblioteca e na CLI, supervisor multi-bot `YuzuhaCluster`, eventos com contexto generalizados para todo o SDK, logs de gateway, busca aguardável de membros, rastreamento de estados de voz, auditoria filtrada e protegida, webhooks ricos, filtros em collectors, rotação de presença, sweepers de cache e descoberta de instância — a atualização da biblioteca Yuzuha foi preparada em 17/11/2026 (0.7.0).

**Notas de comportamento**
- `ctx.resources.users.auditLogs(guildID, input?)` passa a validar o servidor atual e exigir `ViewAuditLog` para o autor e para o bot quando a autorização de recursos está ativa (padrão); chamadas administrativas confiáveis fora do contexto de um usuário devem usar `bot.resources.users.auditLogs(...)`.
- Em topologias multi-shard sem `lock` distribuído, o `Scheduler` e a varredura periódica de variáveis iniciam apenas no shard líder por padrão (`schedulerMode: 'leader'`), evitando execuções duplicadas entre processos; `CollectedMessageInfo` passa a estender `IncomingMessage` com metadados completos, e o schema persistido do `SQLiteStore` permanece em `3` sem migração de dados.

- **Sharding nativo, CLI multiprocesso e `YuzuhaCluster`:** novos `bot.shard`, `ctx.shard`, `shardIdForGuild` e `YuzuhaOptions.sharding` (`BotShard` com `id`, `ids`, `count`, `isLeader`, `broadcastEval`, `fetchClientValues`, `respawn`, auto-attach de `ShardClientUtil` em processos filhos e códigos `SHARDING_OPTIONS` / `SHARDING_UNAVAILABLE`); novas flags `--shards <auto|1..4096>` e `--shards-per-process <1..4096>` em `yuzuha run` sobre `@fluxerjs/sharding` com paginação automática de `/users/@me/guilds` e repasse limpo de `SIGINT`/`SIGTERM`; novo supervisor `YuzuhaCluster` (`YuzuhaClusterEvents`, `CLUSTER_OPTIONS`, `CLUSTER_CLOSED`) sobre `ClientCluster` isolando comandos, prefixos e stores entre múltiplos bots no mesmo processo sem reter tokens em memória inspecionável.
- **Eventos com contexto generalizados e logs de gateway:** `bot.contextEvent`, `defineContextEvent` e `YuzuhaPlugin.contextEvents` aceitam qualquer `ClientEventName` do SDK normalizado por `adaptClientEvent` (preservando inferência de argumentos em `run(ctx, ...args)` e `ctx.eventArgs`, `options.context`, DI `ctx.get`, localização e remoção em `bot.off` / `bot.unplugin`), enquanto operações de canal em `CommandContext` resolvem `this.channelID` por padrão; nova opção `YuzuhaOptions.gatewayLogs` (`boolean | GatewayLogOptions`, `GATEWAY_LOG_OPTIONS`) encaminha `gateway.ready`, `gateway.resumed`, `gateway.shard_*`, `gateway.sharding_required`, `sdk.warn` e `sdk.debug` (quando `debug: true`) para `onLog` e `logger` com limpeza simétrica de listeners.
- **Membros via gateway, estados de voz e auditoria filtrada:** novo `resources.gateway.fetchMembers` consolida múltiplos eventos `guildMembersChunk` correlacionados por `nonce` único com suporte a `query`, `limit`, `userIDs`, `presences`, `timeoutMs` (`GATEWAY_TIMEOUT`) e `AbortSignal` combinado automaticamente em `ctx.resources.gateway`; novo `VoiceStateTracker` exposto em `bot.voiceStates` e `ctx.voiceStates` rastreia entrada, troca de canal, saída, `voiceStatesSync`, snapshot de `ready` e despejo em `channelDelete`/`guildDelete`/`destroy`; `users.auditLogs` aceita `AuditLogQueryInput` (`limit`, `userID`, `actionType`, `before`, `after` com `AUDIT_LOG_OPTIONS` / `AUDIT_LOG_CURSOR`), expõe `changes` e `options` normalizados, exige `ViewAuditLog` no contexto e ganha `mockAuditLogEntry` / `createMockAuditLogs` em `yuzuha/testing`.
- **Webhooks ricos, filtros em collectors e presença rotativa:** `webhooks.send` e `webhooks.editMessage` aceitam payloads ricos (até 10 embeds, arquivos binários/URL, `allowedMentions` e `threadID`, validados com `WEBHOOK_ATTACHMENT` / `WEBHOOK_OPTIONS`), `webhooks.edit` aceita `{ name?, avatar?, channelID? }` e `reason` (verificando `ManageWebhooks` nos canais de origem e destino ao mover) e novo `webhooks.fetchMessage` lê mensagens normalizadas com autorização; `awaitMessage`, `awaitReaction` (posicional ou `AwaitReactionInput`), `collectMessages` e `collectReactions` expõem `IncomingMessage` completo e predicado síncrono `filter` com limpeza imediata de listeners e timers em exceções; `users.setPresence` e `bot.setPresence` aceitam `PresenceInput` completo (`activities`, `customStatus`, `afk`) ao lado de `bot.rotatePresence({ entries, intervalMs, random? })` (`PRESENCE_OPTIONS`).
- **Sweepers periódicos de cache, discovery de instância e `doctor`:** nova opção `YuzuhaOptions.cacheSweepers` (`messages`, `members`, `users` com `CACHE_SWEEPER_OPTIONS`) e controles `bot.startCacheSweepers()` / `bot.stopCacheSweepers()` integrados ao ciclo de `login()` e `destroy()`; nova opção `YuzuhaOptions.discovery` e fábrica `Yuzuha.fromDiscovery(origin, options?, connectOptions?)` (`DISCOVERY_OPTIONS`) resolvem endpoints via `Client.fromDiscovery` rebindando transporte, recursos, CDN, eventos, logs e estados de voz; `defineConfig` aceita `clientOptions`, `discovery` e `cacheSweepers`, e `yuzuha doctor` adiciona a checagem offline `client` para diagnóstico de shards, discovery e caches.

## 0.6.0 · 17/11/2026

Catálogo de mensagens multi-idioma, argumentos tipados ricos e customizáveis, cooldowns por escopo, controle de donos e gate, ciclo de vida de plugins com container DI, métricas Prometheus, servidor HTTP de healthcheck e `GuildSettings` — a atualização da biblioteca Yuzuha foi preparada em 17/11/2026 (0.6.0).

**Notas de comportamento**
- `ArgumentValue` passa a `unknown` para acomodar `arg.custom<T>(...)`, `arg.member()` (`MemberInfo`) e `arg.url()` (`URL`); `defineCommand` preserva a inferência estática completa em `ctx.args` e `ctx.flags`, enquanto chamadas diretas a `parseArgumentsAsync` / `parseFlagsAsync` atendem parsers assíncronos fora do despacho automático do bot.
- `bot.plugin(...)` permanece síncrono para plugins declarativos ou com `setup` síncrono e retorna `Promise<this>` quando `plugin.setup` devolve uma `Promise` (`AsyncYuzuhaPlugin`).
- `RateLimiter.cooldown(key, durationMs, maxUses?)` aceita `maxUses` opcional (compatível com limitadores existentes de 2 argumentos), e o schema persistido do `SQLiteStore` permanece em `3` sem migração de dados, preservando integralmente os textos padrão `pt-BR` em `DEFAULT_MESSAGES`.

- **Catálogo de mensagens e multi-idioma (`messages` e `locale`):** novos `MessageCatalog`, `DEFAULT_LOCALE` (`'pt-BR'`), `DEFAULT_MESSAGES`, `createTranslator`, `YuzuhaOptions.messages` (catálogo parcial direto ou `{ defaultLocale?, locales? }` com fallback em cascata por subtag), `YuzuhaOptions.locale` (fixo ou função sync/async resolvida antes da tokenização e de `ctx.prepare()`, validados com `ConfigError('MESSAGES_OPTIONS')`), `ctx.locale`, `ctx.t(key, ...args)` e localização completa de erros de argumentos, flags, `ArgumentBag`, `commandUsage`/`commandHelp`, guardas de autorização/cooldown/eventos, moderação, `PartialModerationError` e `userError`.
- **Argumentos customizados, builders nativos e `ctx.locals`:** `bot.argumentType(name, definition)` e `arg.custom<T>(name)` suportam parsers síncronos e assíncronos com inferência estática (`YuzuhaError('ARGUMENT_TYPE')`); novos builders `arg.channel()`, `arg.role()`, `arg.member()` (resolvendo `MemberInfo` via `resources.users.member` ou `transport.member`), `arg.url({ protocols? })` (bloqueando esquemas perigosos e credenciais) e `arg.enum([...])`, acompanhados de `channelID`, `roleID` e `parseArgumentsAsync`/`parseFlagsAsync`; nova interface aberta `YuzuhaLocals` em `ctx.locals` e fábrica `YuzuhaOptions.context` executada por despacho em comandos e eventos.
- **Cooldowns por escopo, donos e `gate` de entrada:** `Command.cooldown` e `ctx.cooldown(...)` aceitam `CooldownOptions` (`duration`, `scope`: `'user' | 'channel' | 'guild' | 'global'`, `uses` em `MemoryRateLimiter` / `RateLimiter` e predicado sync/async `bypass`) com herança em subcomandos; novas opções `owners`, `devGuilds`, `bot.isOwner(userID)`, `ctx.isOwner()`, `Command.ownerOnly` (`GuardReason` `'OWNER_ONLY'`), `Command.devOnly` (`'DEV_ONLY'`) e filtro pré-roteamento `YuzuhaOptions.gate` executado antes de prefixo dinâmico, deduplicação e `onUnknownCommand`.
- **Renderizador de ajuda, despacho, DI e ciclo de vida de plugins:** `YuzuhaOptions.helpRenderer` personaliza `bot.help`, `ctx.help`, `$help` e a ajuda de grupos filtrando comandos ocultos, ao lado de `mentionPrefix` (`<@botID>` / `<@!botID>`) e `allowBots` (sempre bloqueando o próprio `transport.botID`); novo container DI tipado com `createServiceKey<T>(description)`, `bot.provide`/`hasService`/`get`/`resolve` e `ctx.get`/`resolve`; `YuzuhaPlugin` ganha `dependsOn`, `setup` sync/async com rollback atômico em falhas, `teardown` reverso (LIFO) em `destroy()` e `await bot.unplugin(name)` removendo comandos, middlewares, eventos, funções (`unregisterAll`), tipos de argumento e serviços do plugin.
- **Observabilidade (`MetricsSink`, `yuzuha/metrics`, `health`) e `GuildSettings`:** novo port `MetricsSink` (`YuzuhaOptions.metrics`, resiliente a exceções) e exportador texto Prometheus 0.0.4 sem dependências em `yuzuha/metrics` (`PrometheusMetrics`, `createPrometheusMetrics`); `bot.health()`, `startHealthServer` (`/health`, `/healthz`, `/metrics`) e flags `--health-port` / `--health-host` em `yuzuha run` e `yuzuha dev`; novo serviço `GuildSettings<Schema>` sobre `Store` com validação declarativa, cache LRU+TTL, coalescência por servidor, invalidação explícita e auxiliar `guildPrefix(settings, key, fallback)` integrado a `prefixCache`.

## 0.5.0 · 17/11/2026

Snapshots copy-on-write em memória, coalescência compacta no `JsonStore`, SQLite normalizado em schema 3 e ports distribuídos `RateLimiter` e `Lock` — a atualização da biblioteca Yuzuha foi preparada em 17/11/2026 (0.5.0).

**Notas de comportamento**
- **Mudança de schema interno do SQLite (`schema 3`):** ao abrir um banco SQLite legado (`yuzuha_state`, schema 2) em modo de escrita, o `SQLiteStore` migra automaticamente e em transação para tabelas normalizadas; versões anteriores da biblioteca não abrem bancos já migrados para v3. Faça backup prévio (`yuzuha data backup`). `State` e `StateBackup` permanecem compatíveis.
- `JsonStore` agora serializa JSON compacto por padrão (`pretty: false`; passe `{ pretty: true }` para identar) e recusa operações após `close()` com `StoreError('STORE_CLOSED')`.
- Com o limitador padrão em memória ou qualquer `RateLimiter` síncrono, `ctx.cooldown(...)` permanece síncrono; com um `RateLimiter` assíncrono (ex.: Redis), comandos nativos que chamam `ctx.cooldown` diretamente devem usar `await ctx.cooldown(...)`.

- **Snapshots e validação incremental (`MemoryStore`):** leituras em `MemoryStore` usam snapshots estruturais copy-on-write e `update()` valida somente as fatias/chaves modificadas (`validateVariableValue`, `validateExpiration`, `validateCasesForGuild`, `validateSchedules`, `validateScheduleHistory`), preservando isolamento contra mutações do chamador, clonagem do retorno antes de confirmar e rollback em falhas.
- **Coalescência e formato compacto (`JsonStore`):** `new JsonStore(path?, options?)` aceita `JsonStoreOptions` (`flushMs`, `pretty`, `onError`, `timers`, validado com `ConfigError('JSON_STORE_OPTIONS')`), agrupa rajadas concorrentes de `update()` em um único commit atômico em disco e expõe `flush()` e `close()` determinísticos.
- **SQLite normalizado (`schema 3`):** `SQLiteStore` persiste dados em `yuzuha_meta`, `yuzuha_variables` (`WITHOUT ROWID`), `yuzuha_raw_variables`, `yuzuha_cases`, `yuzuha_schedules` e `yuzuha_schedule_history`, reutiliza `StatementSync`s em cache, implementa `readVariable` e `queryVariables` diretamente em SQL sem hidratar o estado completo, oferece claims e recuperações atômicas (`claimDueSchedules` e `recoverSchedules`) usadas pelo `Scheduler` quando `lock` externo não está ativo, sincroniza atualizações por delta e mantém inspeção somente leitura na CLI (`v2` e `v3`) sem tocar nos bytes do arquivo.
- **Ports distribuídos (`RateLimiter` e `Lock`):** novos contratos `RateLimiter` (`MemoryRateLimiter`, `YuzuhaOptions.rateLimiter`) para cooldowns e deduplicação síncronos ou assíncronos e `Lock` / `LockLease` (`MemoryLock`, `YuzuhaOptions.lock`, `SchedulerOptions.lock`, validados com `ConfigError('LOCK_OPTIONS')`) para exclusão mútua, renovação de lease no heartbeat e coordenação entre processos no `Scheduler`, preservando a posse do chamador sobre instâncias injetadas.
- **Benchmark de stores:** `benchmarks/store-throughput.mjs` mede vazão (`updateSingle`, `readVariable` e `queryPrefix`) e tamanho em disco para 100 a 100.000 variáveis em `MemoryStore`, `JsonStore` e `SQLiteStore`.

## 0.4.0 · 17/11/2026

Despacho de alto volume, redução de chamadas REST, erros tipados, hooks de guarda, logger compatível com Pino e encerramento limitado — a atualização da biblioteca Yuzuha foi preparada em 17/11/2026 (0.4.0).

**Notas de comportamento**
- `onCooldownCapacity` em `rateLimits` passa a usar `'evict'` como padrão ao atingir `maxCooldowns` (despejando o vencimento mais próximo e registrando `rate_limit.evicted` em vez de derrubar comandos com `COOLDOWN_CAPACITY`); passe `onCooldownCapacity: 'throw'` para manter o erro.
- Falhas de configuração, persistência e transporte agora usam `ConfigError`, `StoreError` e `TransportError` (todas subclasses de `YuzuhaError`, com os mesmos códigos listados em `YUZUHA_ERROR_CODES`).
- `onError(error, ctx, info)` passa a receber `ErrorReportInfo` congelado no terceiro parâmetro (`source`, `event?`, `ctx?`, `executionID?`); callbacks existentes de 1 ou 2 parâmetros permanecem compatíveis.
- `FluxerTransport.edit`, `delete` e `react` enviam requisições diretas às rotas REST sem `fetchMessage` prévio.

- **Transporte e permissões:** `FluxerTransport.member()` ordena cargos em passagem única com `compareSnowflake` (sem `BigInt`) e busca o canal em paralelo via `Promise.all`; `AuthorizationService`, `CommandContext.prepare()` e `bindAuthorizedResources` compartilham `MemberMemo` por execução com deduplicação de promessas em voo e invalidação após mutações de cargos/overwrites; novo `MemberCache` (`YuzuhaOptions.memberCache`) oferece cache LRU+TTL invalidado automaticamente por eventos do gateway. `MockTransport` expõe contadores `calls` e `resetCalls()`, acompanhado do benchmark `benchmarks/rest-calls.mjs`.
- **Agendamento e limpeza de TTL:** `Scheduler` substitui o polling fixo de 1s por timer calculado para o próximo vencimento (limitado a `pollMs` padrão de 30s) usando os `timers` injetados do bot, espaça recuperações em segundo plano por `leaseMs / 3` e escaneia claims/saturação de `globalConcurrency` em passada única. `VariableService` passa a purgar chaves com TTL vencido preguiçosamente em transações de escrita, e `YuzuhaOptions.variables` + `bot.sweepVariables()` executam varredura incremental em segundo plano.
- **Concorrência, prefixos, rate limits e coletores:** novo `YuzuhaOptions.concurrency` (`max`, `perGuild`, `maxPending`) garante justiça por servidor com fila FIFO e evento `dispatch.dropped`; `YuzuhaOptions.prefixCache` (`ttlMs`, `max?`) + `bot.invalidatePrefix()` cacheiam prefixos dinâmicos via LRU e `ValidatedPrefixCache` de 256 entradas reaproveita arrays congelados; deduplicação usa dois baldes temporais geracionais configuráveis via `rateLimits`; coletores passam a usar fila circular limitada (`maxBuffer`, padrão `1_000`) e limpam `collector.collected`; o gateway pré-filtra mensagens de bots e prefixos estáticos antes de `incoming()`, o registro pré-compila mapas de flags e `route()`/`CommandRegistry` substituem regex de corte por varredura de índices.
- **Erros, hooks e retry:** adicionados `YUZUHA_ERROR_CODES`, `isYuzuhaError(error, ...codes)`, `TransportError`, `StoreError` e `ConfigError`; `YuzuhaOptions.errorReply` personaliza respostas de erro; `YuzuhaOptions.hooks` (`onCooldown`, `onDenied`, `onUnknownCommand`) junto com `GuardError.remainingMs` e reason `'CHECK_FAILED'` interceptam guardas e comandos desconhecidos antes do erro padrão; `TransportRetryPolicy` adiciona `backoff`, `maxDelayMs`, `jitter`, `random`, `retryOn` e campo `delayMs` em `transport.retry`.
- **Observabilidade e ciclo de vida:** novo `YuzuhaOptions.logger` (compatível com Pino, `false` para silenciar fallbacks) e `createConsoleLogger({ level? })` encaminham logs por nível sem alterar o resultado dos comandos; `currentExecution()` (`AsyncLocalStorage`) propaga `executionID`, origem e dono em handlers, retries, erros, TTL e agendamentos (`destroy()` só retorna antecipado para o dono da execução); `destroy({ timeoutMs })`, `bot.handleSignals()` e handlers de `timeoutMs`, `unhandledRejection` e `uncaughtException` na CLI limitam a drenagem e registram `shutdown.timeout`.

## 0.3.2 · 09/11/2026

Limpeza de mensagens com `ctx.purge`, TTL de mensagens existentes, resolver com autor padrão e registro de emoji — a atualização da biblioteca Yuzuha foi preparada em 09/11/2026 (0.3.2).

**Notas de comportamento**
- `messages.bulkDelete` aceita um terceiro parâmetro opcional `{ fallback?: 'each' }`; a assinatura anterior continua válida.
- `MessagesResources.purge` é opcional (`purge?`): adaptadores sem ele fazem `ctx.purge` falhar com `NATIVE_UNAVAILABLE` — não quebra implementações existentes.
- `MemberService.resolveUser` aceita consulta opcional e `{ default?: 'author' | userID }`; a chamada com um argumento continua igual.

- `ctx.purge(count, { of? })` apaga as últimas `count` mensagens do canal (1 a 1000, opcionalmente só de um autor) e inclui a mensagem do comando fora da contagem; devolve `{ deleted, via }` — `via` é `'bulk'` ou `'each'` quando a rota em lote falha e a exclusão recai por mensagem.
- `messages.purge(channelID, { limit, authorID?, include? })` lista as últimas `limit` mensagens, filtra por autor, prefixa os `include` deduplicados e tenta a rota em lote; falha de rota (ex.: 404/405) recai para exclusão por mensagem, falhas por ID propagam como antes e `deleted` exclui os `include` removidos (`deletedIDs` os contém).
- `messages.bulkDelete(channelID, ids, { fallback: 'each' })` repete a exclusão mensagem a mensagem só quando a própria rota em lote falha; `ctx.resources` exige `ManageMessages` de autor e bot para `purge` e `bulkDelete` em canais de servidor.
- `ctx.expire(messageID, ttlMs, channelID?)` agenda a exclusão de uma mensagem existente — par agendado de `ctx.delete` com a mesma validação de `ttlMs` (1s–24h) e o mesmo `deleteLater` injetável de `send`/`reply`.
- `ctx.members.resolveUser(query?, { default? })` resolve menção ou ID como antes e, com consulta vazia ou ausente, `default: 'author'` resolve o autor do contexto — inclusive em DMs, sem exigir servidor; um ID ou menção em `default` também serve de substituto.
- `YuzuhaOptions.emoji` registra um mapa nome → emoji exposto por `bot.emoji` e `ctx.emoji` em comandos e eventos com contexto; o mapa é vivo — mutações refletem-se nos contextos, então ajustes em tempo de execução usam `bot.emoji` ou um novo bot com novas opções.
- `CommandContextLike` tipa `purge`, `expire` e `emoji` junto aos membros anteriores.

## 0.3.1 · 06/11/2026

Erros tipados de guarda, retentativa de transporte, resolvers e helpers de canais e CDN — a atualização da biblioteca Yuzuha foi preparada em 06/11/2026 (0.3.1).

**Notas de comportamento**
- `GuardError.reason` é aditivo (`code: 'GUARD'` inalterado); `ctx.mod.can*` devolve `false` para `MEMBER_NOT_FOUND`.
- `YuzuhaOptions.retry` fica LIGADO por padrão (`{ requests: 1, delayMs: 750 }`) só em falhas de rede transitórias; `send`/`reply` reenviam só quando a falha prova que a mensagem não saiu.
- `Resources` ganhou métodos exigidos — `users.bannerURL`, `users.resolveBan`, `channels.lock`/`unlock` e a opção `merge` de `overwrite`; adapters completos devem implementá-los.

- `GuardError` ganhou `reason` tipado (`GuardReason`, ex.: `PERMISSION_MISSING_AUTHOR`, `HIERARCHY`, `SELF_TARGET`, `MEMBER_NOT_FOUND`, `NOT_BANNED`, `COOLDOWN`) e o helper `isGuardReason(error, ...reasons)`; mensagens e `code: 'GUARD'` inalterados.
- Falhas de alvo ausente em moderação agora viram `GuardError` — `MEMBER_NOT_FOUND` (`Membro não encontrado.`) e `NOT_BANNED` (`Este usuário não está banido.`) — mapeadas pelo adaptador via `code`/`status` do SDK; `ctx.mod.can*` devolve `false` nesses casos.
- `ctx.deleteCommandMessage()` apaga a mensagem de comando e degrada `reply` para `send`; `transport.reply` reenvia sem referência quando o alvo já não existe (404).
- `ctx.send`/`ctx.reply` aceitam `{ ttlMs }` (1s–24h) e agendam a exclusão via `timers` injetável do bot; pendências são canceladas em `bot.destroy()` e falhas viram `onLog` `message.ttl_failed`.
- `YuzuhaOptions.retry` controla retentativas de transporte (`{ requests: 1, delayMs: 750 }` por padrão; `false` desliga) só em falhas transitórias de rede, detectadas por `error.code`/`cause.code` — erros de API nunca repetem; emissões por `onLog` `transport.retry`.
- `ctx.members.resolve`, `resolveUser` e `resolveBan` resolvem texto livre (menção, ID, nome exato ou prefixo, insensível a caixa e acentos) em `found`/`ambiguous`/`missing`; `users.resolveBan` expõe o mesmo em recursos com guarda `BanMembers`.
- `createTestBot({ authorization: 'off' })` expõe os recursos brutos nos testes (`unsafeDisableResourceAuthorization`, só para testes, registrado como `authorization.disabled`); `CommandContextLike` tipa helpers de contexto.
- `arg.user().anywhere()` liga menção ou ID em qualquer posição ao argumento (`purge 2 @user`), removendo o token antes do parse posicional e do `rest()`.
- `users.bannerURL(userID, guildID?)` resolve o banner pelo perfil (servidor primeiro) e `UserProfileInfo` traz `bannerURL`; assets animados (`a_*`) saem como `.gif` em todos os objetos de info.
- Novo `cdn`/`ctx.cdn` monta URLs do CDN sem cliente nativo (`avatar`, `banner`, `guildIcon`, `memberBanner`, `emoji`, `sticker`, `asset(url, { size, format })`); `YuzuhaOptions.cdn.mediaBase` define a base.
- `channels.overwrite` ganhou `merge: true` para PATCH de bits (`allow`/`deny`/`neutral`) preservando bits não relacionados; `channels.lock`/`unlock` bloqueiam a permissão por tipo de canal (`SendMessages`/`Connect`) de forma idempotente.
- Novo `cleanReason(texto, { maxLength? })` remove menções e trunca no limite de motivos para compor razões de moderação.
- Novos exports `formatDuration(ms)` (pt-BR, ex.: `10 minutos`) e `MAX_TIMEOUT_MS` (28 dias), junto a `parseDuration`; `CaseRecord.duration` é sempre em milissegundos.

## 0.3.0 · 04/11/2026

Function mode isolado da raiz e `yuzuha/canvas` compatível com `@napi-rs/canvas`. Esta atualização da biblioteca Yuzuha foi preparada em 04/11/2026 (0.3.0).

- `yuzuha/canvas` agora expõe a API napi em processo: `createCanvas`, `loadImage`, `registerFonts`, `GlobalFonts`, `Path2D`, `ImageData`, `DOMMatrix` e os demais exports de `@napi-rs/canvas`. `loadImage` baixa URLs HTTP(S) por `HttpService` com guarda de rede privada, limite de bytes, inspeção de formato e cancelamento. Sem o peer, os exports falham com `CANVAS_DEPENDENCY`.
- `ctx.canvas.send(canvas)` aceita um canvas napi e envia o anexo com as mesmas opções do builder; `ctx.canvas.loadImage(source)` usa o HTTP e o sinal do contexto. `ctx.canvas` continua oferecendo o builder (`create`/`send(builder)`) sem alterações.
- O builder de cartões migrou para `yuzuha/canvas/card` e continua renderizando em processo filho com os mesmos limites.
- O function mode fica isolado em `src/functions/`: `yuzuha/functions` exporta `functions()` que devolve um `ScriptEngine` com os builtins registrados. `new Yuzuha({ engine: functions() })` ou `bot.useEngine(engine)` instalam o engine; comandos com `code`, subcomandos com `code`, eventos de script e `plugin.functions` sem engine falham com `FUNCTIONS_REQUIRED`. A CLI injeta `functions()` automaticamente, preservando a UX de `yuzuha.config.js`.
- **Mudanças incompatíveis:** `import { createCanvas } from 'yuzuha/canvas'` passa a criar um canvas napi em processo — para o builder, migre para `import { createCard } from 'yuzuha/canvas/card'`. `bot.runtime`, `bot.enableFunctions()` e `YuzuhaOptions.limits` foram removidos — instale o engine explicitamente e use `bot.engine` ou `functions({ limits })`. Sem engine, `code:` e `scriptEvent` lançam `FUNCTIONS_REQUIRED`.
- Recursos nativos novos: `channels.sendTyping`, `channels.slowmode` (leitura), `channels.rtcRegions`, `messages.bulkDelete`/`bulkDeleteOwn`/`acknowledgePins`/`clearReadState`, `users.createDM` e `cache.sweepUsers`/`sweepChannels`/`sweepGuilds`. `bulkDelete` exige `ManageMessages` de autor e bot no canal, deduplica os ids e limita o lote a 100 (`BULK_DELETE_LIMIT`).
- A matriz de paridade agora distingue `coberto-recurso` (alcançado por `ctx.resources`, usado também pelas funções) de `coberto-nativo`, e marca como `só-SDK` as constantes, helpers puros e classes de dados reexportados por `yuzuha/sdk`. Membros internos (`_`, `Flags`, `fromOrCreate`, `[Symbol.iterator]`) e propriedades de dados de objetos do SDK foram classificados como só-SDK; eventos do SDK sem função contam como cobertos nativamente via `bot.on`/`bot.client.on`.
- Recursos nativos adicionais: `webhooks.editMessage`/`deleteMessage`, `channels.addRecipient`/`removeRecipient` (grupos de DM; dono exigido para incluir e para remover terceiros, `channels.get` devolve DMs com `recipientIDs`/`ownerID`), `messages.purgeDM` (canal de anotações), `threads.setLocked`/`editSelf`/`editDefaults`, `channels.editThreadDefaults`/`setDefaultForumLayout`, `expressions.createStickersBulk` (lote validado, falhas parciais preservadas), `users.discoveryStatus`/`applyForDiscovery`/`editDiscoveryApplication` e `RoleInfo.hoistPosition`. Segunda leva: `users.me`/`transferOwnership`/`withdrawDiscoveryApplication`, `roles.setRoleHoistPositions`/`resetRoleHoistPositions` (ManageRoles + hierarquia), `messages.deleteAttachment` (ManageMessages salvo mensagem própria)/`sendTo`, `cache.cascadeChannel`/`cascadeGuild` e `stats().cascading`, `bot.isReady()`/`bot.uptime`/`bot.assertReady()` (`BOT_NOT_READY`), `ctx.mod.canBan`/`canKick`/`canModerate` (booleanos, mesma hierarquia), `spoiler` em `AttachmentSpec`/`BinaryAttachmentSpec`. A matriz ganhou `coberto-equivalente` (mapeamentos verificados em `scripts/parity-equivalents.json`) e chega a zero `lacuna`.
- **Contrato público**: as interfaces `Resources` ganharam métodos obrigatórios em toda a cadeia (`channels.sendTyping`/`slowmode`/`rtcRegions`/`addRecipient`/`removeRecipient`/`editThreadDefaults`/`setDefaultForumLayout`, `messages.bulkDelete`/`bulkDeleteOwn`/`acknowledgePins`/`clearReadState`/`purgeDM`/`deleteAttachment`/`sendTo`, `webhooks.editMessage`/`deleteMessage`, `threads.setLocked`/`editSelf`/`editDefaults`, `expressions.createStickersBulk`, `users.createDM`/`me`/`transferOwnership`/`discoveryStatus`/`applyForDiscovery`/`editDiscoveryApplication`/`withdrawDiscoveryApplication`, `roles.setRoleHoistPositions`/`resetRoleHoistPositions`, `cache.sweepUsers`/`sweepChannels`/`sweepGuilds`/`cascadeChannel`/`cascadeGuild`). Adaptadores `Resources` completos precisam implementá-los.: 7 exports de tipos via `yuzuha/sdk/types` e membros internos/de dados como `só-SDK`.
- Documentação refeita com foco na experiência nativa JS/TS: os guias do function mode foram para `docs/functions/`, com índice explicando ativação por `engine: functions()`.
- SDK 3.3.0, Node >=22.13 e schema persistido 2 permanecem compatíveis. Veja [VERSIONING.md](VERSIONING.md#migrar-para-030) antes de atualizar.

## 0.2.1 · 03/11/2026

Paridade nativa ampliada com o Fluxer.js: subpaths do SDK espelhados, pacotes satélites reexportados e novas áreas de recursos para gateway, instância, usuário autenticado e cache. Esta atualização da biblioteca Yuzuha foi preparada em 03/11/2026 (0.2.1).

- `yuzuha/sdk` passa a espelhar os subpaths de `@fluxerjs/core`: `yuzuha/sdk/client`, `/errors`, `/message`, `/cluster` e `/internal`. O teste de consumidor agora compara os exports de cada subpath ao pacote correspondente.
- Os pacotes satélites do monorepo são reexportados como `yuzuha/sdk/types` (com `/routes`), `yuzuha/sdk/rest` (com `/request-manager`), `yuzuha/sdk/ws`, `yuzuha/sdk/builders`, `yuzuha/sdk/collection` e `yuzuha/sdk/util`, que viram dependências diretas. `yuzuha/sdk/voice` e `yuzuha/sdk/sharding` reexportam os peers opcionais homônimos.
- Quatro áreas novas em `ctx.resources` e `bot.resources`: `gateway` envia pedidos brutos ao gateway (membros, contagens, não lidos de fórum, assinatura de threads e payload por shard); `instance` descreve a instância, o gateway, a aplicação e metadados de emoji/sticker; `self` cobre o usuário autenticado com verificação sudo; `cache` expõe estatísticas, limites e limpezas.
- `collectors.collectMessages` e `collectReactions` devolvem `AsyncIterable` sobre os coletores do SDK, com limites `timeMs`/`max`/`signal` e limpeza garantida. Reações exigem `messageID`, como no coletor do SDK. `ReactionVote` ganha `messageID` opcional.
- `messages.bulkFetch` busca janelas de mensagens por canal com hidratação por padrão ou payloads brutos com `hydrate: false`. `messages.searchAll` usa a busca global do client com os mesmos filtros e paginação de `search`.
- As novas áreas passam pela autorização compartilhada como autoridade direta, mesmo contrato de `users` e `messages`; o sinal do comando cancela os streams.
- **Adaptação de integrações:** implementações completas próprias de `Resources` devem fornecer `gateway`, `instance`, `self` e `cache`; `CollectorsResources` e `MessagesResources` ganharam métodos. `@fluxerjs/sharding` declara peer exato em `@fluxerjs/core` 3.0.0 — consumidores que o instalarem precisam de `overrides` para o core fixado. Veja [VERSIONING.md](VERSIONING.md) antes de atualizar.

## 0.2.0 · 02/11/2026

Embeds completos em uma API só, nos modos nativo e function mode, com uma matriz automática de paridade com o SDK. Esta atualização da biblioteca Yuzuha foi preparada em 02/11/2026 (0.2.0); a tag Git `v0.2.0` aponta para esta versão.

- `Embed` aceita `url`, `timestamp`, `author` com ícone e link, `footer.iconURL`, texto alternativo em imagem e miniatura, e `fields[].inline` opcional. Na função `$color` e em `$embedFromObject`, a cor aceita `#RRGGBB`, tupla `r,g,b` ou nome simples; o tipo `Embed` nativo continua recebendo número. `embed()` valida um embed tipado na API nativa e `yuzuha/sdk` continua expondo o `EmbedBuilder` do SDK.
- Mensagens aceitam até 10 embeds, `tts`, `stickerIds`, `flags`, `allowedMentions` e `reply` na API nativa. O padrão continua sem menções e sem ping ao autor respondido. Relaxar menções exige `MentionEveryone` do autor, e TTS exige `SendTtsMessages`.
- Catorze funções novas: `$url`, `$embedTimestamp`, `$author`, `$footerIcon`, `$imageAlt`, `$thumbnailAlt`, `$fields`, `$addField`, `$removeField`, `$editField`, `$embedFromObject`, `$embeds`, `$addEmbed` e `$messageOptions`. `$field` aceita valor vazio quando é inline.
- `$fetchMessage` e `$messages` devolvem `embeds` normalizados, com `type`, `provider`, `video`, `audio`, `nsfw` e `children` somente leitura.
- Mudança incompatível: `MessageInfo.embeds` é obrigatório para implementações próprias de `MessagesResources`. Objetos de mensagem em script rejeitam chaves desconhecidas, que antes viravam embed sem validação. Veja [VERSIONING.md](VERSIONING.md#migrar-para-020).
- `npm run docs:generate` gera [PARITY-MATRIX.md](docs/PARITY-MATRIX.md), que classifica cada export do SDK como coberto por script, coberto pelo código nativo, só-SDK ou lacuna. Um teste falha quando o SDK ganha export sem área.
- Catálogo do function mode: de 322 para **336** funções. [FUNCTION-GAPS.md](docs/functions/FUNCTION-GAPS.md) foi atualizado com a contagem real.

## 0.1.9 · 29/10/2026

Composição opcional de cartões para comandos, eventos e function mode, com fontes locais e renderização isolada. Esta atualização da biblioteca Yuzuha foi preparada em 29/10/2026 (0.1.9).

- `yuzuha/canvas` oferece builder tipado para texto, imagens, avatares, formas, gradientes, sombras, badges e progresso. A raiz e o function mode continuam importáveis sem instalar `@napi-rs/canvas`; o backend carrega somente no processo filho durante a renderização.
- `ctx.canvas.send` e `bot.contextEvent` permitem anexar imagens em comandos e eventos sem mensagem. O canal é explícito quando o evento não o fornece.
- Doze funções `$canvas*` mantêm cenas privadas por execução e elevam o catálogo canônico de 310 para **322**. Quotas, cancelamento e limites atravessam `$try`.
- Inter 4.1 Regular e Bold acompanham os arquivos originais e a licença OFL. Fontes próprias podem vir de bytes, aliases configurados ou HTTP submetido à política do contexto.
- Canvas e Sharp compartilham no máximo dois processos simultâneos, sem fila implícita. Canvas não depende de Sharp; `yuzuha/images` preserva seu contrato.
- Perfil, boas-vindas e ranking têm versões JS, TS e function mode e geram nove PNGs offline. O tarball verifica imports sem os peers e renderização real com Canvas sem Sharp.
- SDK 3.3.0, Node >=22.13 e schema persistido 2 permanecem compatíveis.

## 0.1.8 · 28/10/2026

Bases de bots, buscas e páginas do Fluxer.js, com autorização compartilhada e correções de limites, streams e cooldowns. Esta atualização da biblioteca Yuzuha foi preparada em 28/10/2026 (0.1.8).

- A CLI oferece sete bases JS/TS com `templates` e `init --template`: simple, multifunctional, moderation, community, economy, entertainment e utility. A multifuncional reúne 24 comandos raiz; os projetos incluem configuração, exemplos e testes offline. O scaffold padrão e `--functions` continuam disponíveis.
- A distribuição preserva o modo executável da CLI e testa a instalação, os tipos e o dispatch dos 14 pares de base/linguagem a partir do tarball.
- Quatro funções novas levam o catálogo de 306 a **310**: `$searchMessagesAdvanced`, `$pinnedMessagesPage`, `$reactionUsersPage` e `$threadMember`. Seus recursos e tipos também estão disponíveis na API nativa.
- A busca aceita filtros de conteúdo, frases, autores, canais, menções, anexos, IDs e ordenação sem exigir texto. A validação é compartilhada entre scripts e adaptador, copia arrays e limita as opções a 32 KiB; a busca anterior continua disponível, incluindo cursor vazio.
- Páginas de fixadas preservam ordem de fixação, timestamps, `hasMore` e cursor ISO. Páginas de reações preservam `hasMore`/`nextAfter`, incluindo respostas legadas em array. A consulta individual de membros de threads inclui flags e metadados de mute, com o autor do contexto como padrão nos scripts.
- Mutações de emojis e stickers pelo contexto exigem `ManageExpressions` de autor e bot no servidor atual. Criar emoji verifica as permissões antes do download e revalida antes de criar o recurso. Guards não são capturados por `$try`.
- `$jsonEncode` preserva guards, limites, cancelamento, controle de loops e `PartialModerationError`. Incrementos, remoções/inclusões em arrays e atualizações por caminho verificam a saída antes do commit, preservando valor, TTL e ausência quando recusados.
- O prazo cooperativo do runtime usa relógio monotônico. Esperas externas sobrepostas ou aninhadas descontam seu intervalo uma única vez, sem conceder tempo duplicado.
- HTTP valida sub-redes IPv4/IPv6, inclusive IPv4 mapeado, link-local e redes especiais. Literais IPv6 públicos funcionam sem consulta DNS; credenciais na URL e corpos em GET/HEAD são recusados.
- Redirects preservam os métodos conforme o padrão Fetch e removem cabeçalhos de conteúdo quando descartam o corpo. Respostas binárias copiam chunks reutilizados; cancelamento libera readers mesmo quando a fonte não conclui a limpeza.
- Anexos por stream mantêm os metadados validados durante a leitura e não deixam um timeout agendado quando a fonte já está bloqueada por outro reader.
- Deduplicação de mensagens e consultas de cooldown ativo deixam de varrer o mapa de cooldowns. A coleta considera vencimentos e pressão de capacidade; renovação e admissão reutilizam entradas expiradas, mantendo o teto de 100 mil. Flags malformadas geram `GuardError` antes do handler.
- Um benchmark reproduzível compara a implementação anterior e a atual com amostras intercaladas. O ganho é localizado na manutenção removida; cenários comuns tiveram resultados mistos, registrados sem alegação de aceleração geral.
- Referências, catálogo do editor, guias e consumidores JS/TS acompanham os novos contratos. O SDK continua fixado em 3.3.0, o schema persistido em 2 e os sete entrypoints permanecem disponíveis.
- **Adaptação de integrações:** implementações completas próprias de `MessagesResources` devem acrescentar `pinnedPage` e `reactionUsersPage`; `ThreadsResources` deve acrescentar `member`. Comandos antes autorizados apenas pelo bot podem receber `GuardError` nas mutações de expressões. Apesar da numeração patch, esta entrega altera esses contratos; veja [VERSIONING.md](VERSIONING.md) antes de atualizar.

## 0.1.7 · 23/10/2026

Loops controláveis, comparadores de arrays, regex isolada, decimais exatos e busca pela CLI, com o conteúdo preparado na 0.1.6. Esta atualização da biblioteca Yuzuha foi preparada em 23/10/2026 (0.1.7).

- `yuzuha functions --search <termo>` filtra nomes, aliases e descrições por trecho, sem distinguir maiúsculas e minúsculas. Aceita `$` inicial e combina com categoria, JSON, exportação de catálogo e filtros de plugins, preservando a ordem dos resultados.
- Buscas sem resultados encerram com sucesso e retornam uma mensagem no terminal ou uma lista vazia em JSON. Termos vazios, ausentes ou repetidos são recusados; categorias desconhecidas continuam sendo erros.
- Consultas paginadas de variáveis por prefixo, com TTL e cursor; índice SQLite derivado do snapshot e invalidado por trigger. Streaming UTF-8 em scripts, com backpressure, controle de loop e cancelamento.
- `yuzuha/images` adiciona transformação opcional de PNG/JPEG/WebP com Sharp em processos limitados e canceláveis. `ctx.sendStream` lê anexos com orçamento e prazo antes do upload de bytes exigido pelo SDK.
- Auditoria de integrações documenta configuração de shards já suportada pelo core, gerenciamento externo de processos e ausência de contratos para componentes/comandos de aplicação.
- Tarefas aceitam prioridade persistida; `globalConcurrency` coordena claims no store compartilhado, preservando o limite local.
- **18 funções novas**, totalizando **306**: `guildFeatures`, `leaveGuild`, `while`, `break`, `continue`, `arraySortWith`, `sortLeft`, `sortRight`, `regexTest`, `regexMatch`, `regexReplace`, `decimal`, `decimalCompare`, `decimalRound`, `queryVars`, `httpStream`, `httpChunk` e `httpChunkIndex`.
- `ctx.guildFeatures()` copia as features do servidor; `ctx.leaveGuild()` só permite a saída solicitada pelo dono do servidor, com a mesma autorização nos scripts. Ports customizados antigos continuam válidos; ausência do recurso retorna `NATIVE_UNAVAILABLE`.
- Loops restauram o contexto ao sair; `break` e `continue` atravessam `$try` e afetam o corpo do loop mais próximo. Comparadores usam ordenação estável e orçamento compartilhado. Decimais retornam texto e usam até 1000 dígitos, sem perda por `Number`.
- Regex roda em workers limitados, com cancelamento, prazo e limites de entrada, correspondências e saída. O worker é incluído no tarball e não executa JavaScript fornecido pelo script.
- Inclui as otimizações de dispatch, runtime e estado, as APIs nativas de música, a integração Lavalink v4 e a ponte de áudio descritas na entrada 0.1.6. SDK 3.3.0, schema 2 e imports anteriores permanecem compatíveis.
- Erros do gateway e de shards chegam aos hooks `onError`/`onLog` mesmo sem listeners do usuário. Os listeners padrão permanecem ativos durante o encerramento e preservam os listeners de clients injetados.
- O parser salta trechos de texto comum mantendo offsets, escapes e diagnósticos. A limpeza de `$httpStream` não bloqueia o comando quando a fonte deixa o cancelamento pendente.
- Biblioteca e CLI voltam à raiz do repositório, com instalação npm, guias Markdown e exemplos incluídos no pacote. O site fica arquivado para uma etapa futura.

## 0.1.6 · 22/10/2026

Dispatch, argumentos, runtime e leituras de estado mais rápidos, com ferramentas nativas para música e integração Lavalink v4. Esta atualização da biblioteca Yuzuha foi preparada em 22/10/2026 (0.1.6).

- Deduplicação usa uma fila circular de 10000 entradas; mensagens ignoradas seguem um caminho curto. Prefixos estáticos são reaproveitados, o sinal de encerramento é compartilhado e serviços, mapas de argumentos e variáveis do contexto são criados sob demanda.
- Registro individual de comandos valida conflitos antes de inserir, sem copiar todo o catálogo. Carga e recarga continuam atômicas. Argumentos simples usam tokenização por trechos; o caminho de aspas/apóstrofos evita inspecionar repetidamente a palavra em construção. Escapes, flags e erros de entrada são preservados.
- Parser acumula trechos de texto; evaluator evita promises para literais e resolve funções com cache fraco por AST. A validação continua ativa para ASTs externos ou editados, com ordem, tipos, guards, orçamento e falhas parciais preservados.
- Leituras pontuais em memória e JSON copiam somente o valor solicitado e respeitam TTL e ordenação das transações. Stores próprios conservam o caminho anterior; `readVariable` é uma capacidade opcional. SQLite reutiliza statements sem alterar schema, WAL ou validação antes do commit.
- `yuzuha/music` entrega cliente Lavalink v4 com REST/WebSocket autenticados, retomada de sessão, reconexão limitada, cancelamento, limite de respostas/requisições, cache LRU com orçamento de bytes e compartilhamento de buscas simultâneas.
- Gerenciador de música com distribuição de novos players entre nodes disponíveis, filas limitadas por servidor, avanço automático, loop, pause, skip, stop, seek, volume e filtros. Controles e eventos são serializados; falhas de PATCH preservam as faixas pendentes.
- Sessões Lavalink perdidas são reconstruídas com concorrência limitada, posição, pausa, filtros e renovação de voz. Sessões retomadas preservam a reprodução; eventos aguardam a confirmação do handshake. Respostas antigas não alteram a fila.
- Filas permitem remover, mover, embaralhar e consultar páginas sem copiar todo o catálogo. Controles pendentes são limitados por player; eventos de fim mantêm capacidade reservada. Nodes consideram CPU, players e frames ao distribuir carga; saídas pelo plugin ignoram os contadores de voz Discord, evitando perda falsa no balanceamento.
- Buscas com signals distintos compartilham a requisição, com cancelamento por chamada e aborto quando todos desistem. Decode de faixas/lotes e diagnósticos de cache/rede completam a API; parsing de flags evita mapas e objetos temporários por valor.
- `FluxerVoice` carrega `@fluxerjs/voice` opcionalmente para áudio WebM/Opus nativo. `ctx.voice` e `ctx.music` recebem serviços configurados e participam do encerramento.
- `FluxerLavalinkBridge` e o plugin `yuzuha-audio` conectam a saída Opus do Lavalink 4.2.2 ao SDK do Fluxer. Mantêm uma publicação entre faixas, pausa, seek e filtros; transmissão incremental, limites, cancelamento e reconexão liberam os recursos por servidor. A integração local usa áudio e decoder reais, com publicação LiveKit simulada.
- `MockMusicBackend`, `mockTrack`, exemplo offline, guia de música e benchmarks adicionais acompanham a versão. Relatórios anteriores/atuais e método estão em [BENCHMARKS.md](docs/BENCHMARKS.md). SDK 3.3.0, schema 2 e 288 funções de script permanecem compatíveis.

## 0.1.5 · 22/10/2026

Subcomandos e flags tipadas, ajuda derivada das definições e testes nativos com relógio controlável, com projetos gerados prontos para compartilhar. Esta atualização da biblioteca Yuzuha foi preparada em 22/10/2026 (0.1.5).

- Comandos aceitam árvores de subcomandos e flags com inferência de tipos, aliases, valores entre aspas e separador `--`. As restrições dos grupos são preservadas na execução dos filhos.
- Ajuda detalha argumentos, flags, escolhas, valores padrão, exemplos e subcomandos. Erros de entrada incluem o uso esperado; metadados também ficam disponíveis no JSON de `check`.
- `createTestBot`, em `yuzuha/testing`, reúne transporte, recursos simulados, estado isolado, mensagens, erros e resultados. O relógio controlável permite verificar cooldown, TTL e tarefas sem aguardar tempo real; o descarte aguarda o encerramento.
- `init` usa dependência npm por padrão; `--local` seleciona a instalação local explicitamente. Projetos JS/TS incluem teste offline de exemplo e `npm test`.
- SDK permanece em 3.3.0 e o catálogo mantém 288 funções. Os contratos e exemplos novos são compartilhados com a documentação e a validação do pacote instalado.

## 0.1.4 · 22/10/2026

Eventos em scripts, cron com fuso, HTTP em streaming e ferramentas de manutenção e testes offline, com autorização compartilhada nos recursos. Esta atualização da biblioteca Yuzuha foi preparada em 22/10/2026 (0.1.4).

- **19 funções novas**, totalizando **288**: eventos, cron, HTTP multipart, conjuntos de arrays, bytes, percentuais, conversão exata de bases, pré-carga de mensagens e criação de emojis em lote. O SDK permanece em **3.3.0**.
- Mutações de cargos, canais e webhooks em `ctx.resources` verificam autor e bot, servidor, permissões locais e hierarquia aplicável, tanto em scripts quanto em comandos nativos. IDs autorizados são usados na operação final; tokens de webhook não dispensam os guards.
- `bot.scriptEvent` e `plugin.scriptEvents` atendem seis eventos do SDK com dados próprios e imutáveis. Payloads parciais mantêm campos ausentes como `null`; reply exige mensagem disponível. Cancelamento, erros, logs e encerramento seguem o ciclo de vida do bot.
- Scheduler aceita cron de cinco campos, fusos IANA, políticas de execuções atrasadas, concorrência limitada e jitter de retry. Mantém claims, heartbeat e proteção de efeitos parciais; trata transições de horário de verão e expressões sem ocorrência válida.
- `HttpService.stream` entrega o corpo incrementalmente, mantendo timeout, limite e cancelamento durante a leitura. Multipart aceita texto e bytes; políticas por comando só restringem hosts e limites existentes. `$try` continua sem capturar guards e cancelamento.
- Transações reduzem cópias redundantes mantendo isolamento e rollback. `StateMaintenance` oferece estatísticas, limpeza paginada por cursor e backup versionado; restore valida conflitos e claims antes de aplicar, com simulação por padrão.
- CLI acrescenta `lint --json`, exportação de catálogo de plugins, `test` com cenários JSON offline e `data` para manutenção. Lint e cenários não importam código do usuário; exportar funções de uma config exige indicar o arquivo confiável explicitamente.
- Ports próprios precisam implementar os novos métodos e o campo `RoleInfo.managed`; o SDK fixado não expõe esse metadado. As mudanças de autorização e migração estão em [VERSIONING.md](VERSIONING.md).
- Correções de integração preservam IDs reais em eventos sem cache, recusam autor ausente antes de consultas ou dados de usuário, rejeitam arrays esparsos antes de persistir e descartam corpos HTTP também em falhas de redirecionamento.
- Catálogo do editor, referência gerada, documentação e testes do pacote instalado atualizados. Instruções de instalação pelo npm e de uso local incluídas; a validação funcional é offline, sem login no Fluxer.
- Manifest usa o caminho normalizado da CLI para evitar avisos no publish; o teste do pacote instalado também verifica `npm exec --offline -- yuzuha --version`.

## 0.1.3 · 21/10/2026

Histórico de tarefas, diagnósticos no editor, variáveis com expiração e mais recursos do Fluxer, com cancelamento e logs integrados. Esta atualização da biblioteca Yuzuha foi preparada em 21/10/2026 (0.1.3).

- **24 funções novas**, totalizando **269**: moderação de voz, threads ativas/arquivadas, canais de link, avisos de conteúdo, perfis, contagens ao vivo, TTL, transações declarativas e histórico/reexecução de tarefas.
- `ctx.mod.move`, `mute` e `deafen` compartilham guards de autor/bot, hierarquia, proteção de alvos e casos; falhas parciais continuam escapando de `$try` e impedem retry.
- Threads arquivadas preservam membros, paginação e cursores; perfis normalizados e contagens de gateway incluem timeout e cancelamento. O SDK permanece em **3.3.0**.
- Scheduler persiste histórico limitado, oferece consulta de falhas e reexecução manual segura, renova a claim por heartbeat e encaminha falhas de manutenção aos hooks. Encerramento cancela e aguarda a finalização das execuções rastreadas.
- Variáveis recebem TTL consistente em memória, JSON e SQLite; `userFor` escolhe outro usuário explicitamente. `$dataTransaction` executa até 100 operações entre escopos com rollback, validação e limite de saída antes do commit.
- Editor aponta sintaxe, nomes desconhecidos e aridade em arquivos e strings JS/TS, com posições UTF-16. Catálogos JSON de plugins atualizam sugestões e diagnósticos sem importar código do workspace.
- HTTP e collectors recebem automaticamente `ctx.signal`; cancelamento encerra esperas, remove listeners e não é capturado por `$try`. Respostas HTTP que chegam após o cancelamento têm o corpo descartado.
- `onLog` fornece eventos estruturados com correlação, resultado e duração, sem incluir entrada de comandos, mensagens de erro ou tokens automaticamente. Não há serviço de telemetria.
- Contextos criam os adaptadores de HTTP/collectors sob demanda. Benchmarks acrescentam catálogo grande, payload maior, séries de memória e comparação com baseline compatível, com limiar opcional de regressão.
- Documentação, exemplos de migração e verificações do pacote/editor atualizados. Validação continua offline, sem login ou publicação.

## 0.1.2 · 21/10/2026

Busca e envio de mensagens, gestão de membros e threads, tarefas editáveis, transações entre chaves e ferramentas de desenvolvimento. Esta atualização da biblioteca Yuzuha foi preparada em 21/10/2026 (0.1.2).

- **21 funções novas**, totalizando **245**: mensagens diretas, encaminhamento, buscas, apelidos, servidor, threads, convites/vanity, clonagem, anexos e controles de agendamento.
- Histórico com cursores `before`, `after` ou `around`; buscas preservam paginação e o estado de indexação do Fluxer.
- `ctx.members.setNickname` e `$nickname` compartilham motivo, permissões do autor/bot, hierarquia e proteção do dono. `ctx.members.search` acrescenta busca por nome.
- Edição de servidor e threads, entrada/saída do bot em threads, convites/vanity e clonagem de expressões sobre **@fluxerjs/core 3.3.0**.
- `$fileBase64`, `$sendFileBase64`, `$sendAttachments` e `sendBytes`/`sendAttachments` nativos: até dez anexos URL/binários na mesma mensagem, com descrições e menções desabilitadas.
- Scheduler com edição, pausa, retomada e política persistente de retry/backoff por tarefa. Alterações recusam tarefas em execução; scripts só alteram tarefas do mesmo autor e servidor.
- Falhas de dispatch agora chegam ao scheduler. Guards e moderação aplicada ou parcialmente concluída encerram a tarefa sem retry automático; claims impedem que uma conclusão antiga apague uma tarefa reivindicada novamente.
- `ctx.data.transaction` oferece operações síncronas entre várias chaves e escopos, com rollback, validação antes do commit e isolamento em memória, JSON e SQLite.
- `yuzuha doctor [config] [--json]` verifica Node, SDK, configuração, comandos, permissões declaradas, presença de token e acesso ao caminho do store, sem login ou exposição de segredos.
- Extensão VS Code incluída no pacote e instalador VSIX local: autocomplete, argumentos em snippets, hover e assinatura ativa para `.yz`/`.yuzuha` e strings JS/TS. Catálogo gerado do registro; `yuzuha/tooling` expõe os auxiliares de linguagem.
- Benchmarks reproduzíveis de dispatch, compilação, avaliação, memória e transações concorrentes, com aquecimento, amostras e JSON. Resultados locais não representam desempenho em rede.
- Guias de migração, editor, benchmarks e cobertura atualizados; validação offline dos contratos novos e do tarball instalado.

## 0.1.1 · 21/10/2026

Mais recursos do Fluxer.js nos modos nativo e script, operações de arrays e correções de execução, JSON e HTTP. Esta atualização da biblioteca Yuzuha foi preparada em 21/10/2026 (0.1.1).

- **26 funções novas**, totalizando **224**: reações de mensagens, membros de threads, edição de emojis, criação/edição/exclusão de stickers, posição de canais/cargos e categorias.
- `$arrayMap`, `$arrayFilter`, `$arraySome`, `$arrayEvery`, `$arrayFind`, `$arrayReduce` e `$arraySortBy`, com expressões reavaliadas por item, curto-circuito, restauração de variáveis e os mesmos orçamentos do runtime. `$loopAccumulator` expõe o acumulador da redução.
- `$arrayConcat`, `$arrayFlat`, `$arrayChunk`, `$jsonValues` e `$jsonEntries` para compor e consultar dados sem alterar os valores originais.
- Os recursos de `ctx.resources` compartilham as novas operações com scripts. Listas de usuários de reações e membros de threads aceitam limite e cursor de paginação.
- `$createEmoji[nome;url]` baixa bytes respeitando a política HTTP e envia base64 ao SDK; corrige o envio da URL como se fosse uma imagem codificada. `ctx.http.requestBytes` permite downloads binários sem conversão UTF-8.
- HTTP remove credenciais ao seguir redirecionamentos para outra origem, cancela streams que excedem o tamanho permitido e identifica timeout durante a leitura do corpo.
- Caminhos JSON deixam de seguir propriedades herdadas; `$object` e `$jsonMerge` preservam `__proto__` como dado. Escritas em arrays por caminho aceitam índices de **0 a 9999**, evitando alocações descontroladas.
- `$range` termina corretamente nos extremos de inteiros seguros; loops verificam a saída entre iterações, e `$loopValue` preserva itens `null`.
- Deduplicação de valores primitivos em `$arrayUnique` usa um conjunto, mantendo igualdade profunda para objetos. Arquivar e bloquear uma thread usa uma única chamada ao SDK.
- Resolução de emojis, stickers e cargos preserva erros de transporte; buscas por ID deixam de disparar listagens extras após falha.
- `mockResources` aceita implementações parciais por método, mantém `this` para campos privados e informa recursos ausentes com `NATIVE_UNAVAILABLE`.
- Referência gerada, inventário de lacunas, exemplos e testes offline atualizados. O SDK continua fixado em **@fluxerjs/core 3.3.0**; os wrappers ampliam a cobertura sem prometer uma função para cada método do SDK.

## 0.1.0 · 20/10/2026

Primeira versão do Yuzuha como framework para Fluxer.js com function mode opcional. Um bot nativo ganha comandos tipados, guards, estado, moderação, recursos, agendamentos e HTTP sem carregar o runtime de scripts; quem quiser a sintaxe curta ativa `yuzuha/functions`.

- Entrypoint `yuzuha` focado em JS/TS: `Yuzuha`, `defineCommand`, `arg`, eventos, contexto, plugins, middleware, recursos, stores, scheduler, HTTP e `yuzuha/sdk`.
- Function mode isolado em `yuzuha/functions`: parser, AST, evaluator, `Runtime`, `registerBuiltins`, `script()` e **198 funções**.
- Builtins registrados sob demanda: comandos nativos não pagam o custo nem expõem a linguagem; `code` ativa o modo automaticamente e `bot.enableFunctions()` permite pré-carregar.
- Comandos com prefixos, aliases, argumentos tipados, cooldowns, permissões, checks, middleware e recarga atômica de diretórios.
- Eventos tipados, plugins com comandos/eventos/funções e encerramento idempotente.
- Moderação compartilhada entre JS/TS e scripts, com permissões efetivas, hierarquia, proteção do alvo e casos por servidor.
- Recursos de usuários, membros, servidor, banimentos, auditoria, presença, cargos, canais, mensagens, fixados, anexos, convites, webhooks, emojis, stickers, threads e fóruns.
- Coletores com timeout e filtro por autor, `$confirm`, JSON, arrays, texto, números, datas, loops e caminhos persistentes.
- Agendamentos persistentes com retry e recuperação de tarefas órfãs; HTTP com timeout, limite de bytes, allowlist e bloqueio de hosts privados.
- Estado em memória, JSON e SQLite com schema 2, transações, snapshots isolados e migração automática do schema 1.
- CLI `init`, `check`, `functions`, `run` e `dev`; scaffolds JS/TS com `--functions` opcional.
- `MockTransport`, `mockResources` e `MemoryStore` para validação offline, sem login ou ações reais.
- **168 testes** offline, **198 funções** na referência gerada e documentação de linguagem, framework, API, arquitetura, estado, paridade, CLI e validação.
