# Plano de implementação do Yuzuha

## Objetivo e experiência

Ser um Fluxer.js melhorado: manter o SDK e o gateway originais e entregar a
ergonomia que falta para bots — comandos, argumentos tipados, guards, estado,
moderação, recursos, agendamentos, HTTP e testes offline. O function mode é um
adaptador opcional, não a identidade do projeto. Implementação original em
TypeScript, saída ESM e declarações de tipos. Node >=22.13.

Exemplo de aceite central (JS/TS):

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ban',
  args: { membro: arg.user().required(), motivo: arg.text().rest() },
  async run(ctx) {
    const caso = await ctx.mod.ban(ctx.args.get('membro'), {
      reason: ctx.args.get('motivo') ?? '',
    });
    await ctx.reply(`Membro banido. Caso #${caso.id}.`);
  },
});
```

O mesmo caso de uso em function mode, disponível em `yuzuha/functions`:

```text
$modBan[$mentioned[1];$messageSlice[1]]
$reply[Membro banido. Caso #$caseID.]
```

As duas formas compartilham guards, permissões, moderação, persistência e
recursos. O runtime de scripts só é registrado quando você usa o function mode.

## Arquitetura e decisões

1. SDK: fixar `@fluxerjs/core` 3.4.0, reexportar em `yuzuha/sdk` e expor
   `bot.client`. Não reimplementar gateway, REST, cache ou voz. Atualizações do SDK
   exigem revisão da matriz de cobertura e testes do adaptador.
2. Entrypoints: `yuzuha` é nativo; `yuzuha/functions` contém parser, AST,
   evaluator, `Runtime`, `registerBuiltins` e `script()`. `yuzuha/sdk`,
   `yuzuha/testing` e os auxiliares de editor em `yuzuha/tooling` completam a superfície pública.
3. Ativação do function mode: comandos com `code` e eventos de script exigem um
   engine explícito — `engine: functions()` nas opções ou `bot.useEngine(engine)`.
   A CLI injeta `functions()` automaticamente. Bots 100% nativos não carregam o runtime.
4. Transporte: interface pequena, tipada e substituível. Adaptador Fluxer real e
   adaptador em memória para testes sem token. Objetos de mensagens preservam os
   dados usados pelo contexto; o acesso ao objeto original é explícito.
5. Linguagem: parser recursivo para texto e `$nome[argumentos]`; `;` separa
   argumentos, `\` escapa delimitadores. AST com offsets, linha e coluna. As chamadas
   são avaliadas da esquerda para a direita. Dados de usuário nunca são
   reinterpretados como código.
6. Execução: registro extensível de funções, avaliação preguiçosa para guards e
   condicionais, valores tipados quando uma expressão ocupa todo o argumento,
   variáveis locais, orçamento de chamadas/profundidade/saída e prazo cooperativo.
   Sem eval, Function ou acesso JS arbitrário dentro da linguagem. Plugins JS são
   código confiável; limites cooperativos não constituem sandbox de processos.
7. Framework: prefixos, aliases, argumentos declarativos opcionais, middleware,
   cooldown, permissões, hooks e carregamento de comandos JS/TS. Novo conjunto de
   comandos só substitui o anterior depois de carregar e validar todos os arquivos.
8. Moderação: checagens compartilhadas entre JS/TS e scripts, permissões efetivas,
   hierarquia do autor e do bot, proteção do dono/bot/autor, casos por servidor.
   Se o registro posterior falhar, a ação não se repete: erro parcial específico.
9. Estado: memória, JSON com substituição atômica e SQLite com WAL e transações
   para processos concorrentes; numeração de casos e variáveis por escopo.
   Arquivos fora do cwd por padrão via XDG. Uma falha de leitura não apaga dados.
10. CLI: scaffolds JS/TS com `init`, execução/recarga com `run`/`dev`, diagnóstico
    com `check`/`doctor`, `lint` textual, catálogos de funções, cenários offline
    e manutenção de dados. Nenhuma ferramenta de validação faz login real.
    Projetos novos exportam `bootstrap()` em `src/index`; a CLI também aceita
    configs planas de `yuzuha.config` por compatibilidade. `bootstrap()` não
    carrega function mode sozinho; a CLI injeta `functions()` quando a instância
    ainda não tem engine, preservando a decisão 3.

## Entregas e dependências

A atualização 0.9.0 move o SDK para 3.4.0 e amplia o contrato de paridade
segura para dez pacotes, incluindo `@fluxerjs/sharding-redis`: 957/957 itens
seguros cobertos, zero pending e 471 funções canônicas. Ela adiciona crosspost,
canais de anúncios, discovery, experimentos, badges, renovação de anexos,
dados de posts, eventos redigidos de saúde/sinalização/operator pass e campos
normalizados novos de entidades, além de bootstrap/config aninhada, sharding
com `src/index` e website estático. O schema SQLite permanece em 3.

A atualização 0.8.0 fecha o contrato de paridade segura por funções sobre nove
pacotes do SDK: 934/934 itens seguros cobertos, zero pending e 459 funções
canônicas. Ela integra operações puras, recursos administrativos autorizados,
entidades, eventos redigidos e controles de voz/música, além de otimizações de
tokenização, execução de scripts e escritas pontuais de SQLite. O SDK continua
fixado em 3.3.0 e o schema SQLite permanece em 3.

A atualização 0.7.0 aprofunda a cobertura nativa do SDK, sharding, clusters e
operação contínua sobre o Fluxer.js 3.3.0: ela expõe contexto de shard nativo
(`bot.shard`, `ctx.shard`, `shardIdForGuild`, coordenação leader-only padrão do
scheduler/sweep), supervisão multiprocesso em `yuzuha run --shards <auto|N>
[--shards-per-process <N>]` sobre `@fluxerjs/sharding` e supervisão multi-bot em
processo via `YuzuhaCluster` (`ClientCluster`); generaliza `bot.contextEvent`,
`defineContextEvent` e `plugin.contextEvents` para qualquer `ClientEventName`
via `adaptClientEvent` e encaminha eventos de gateway/shards a `onLog`/`logger`
com `gatewayLogs`; adiciona `gateway.fetchMembers` aguardável por chunks com
`nonce`/`AbortSignal`, rastreamento reativo de estados de voz (`VoiceStateTracker`
em `bot.voiceStates`/`ctx.voiceStates`), `users.auditLogs` com filtros de consulta,
`changes`/`options` normalizados, guarda `ViewAuditLog` e mocks de teste,
webhooks ricos (embeds, anexos, `allowedMentions`, `threadID`, `avatar`,
`channelID` com autorização dupla e `fetchMessage`), predicados `filter`
síncronos e metadados completos `IncomingMessage` em todos os collectors,
presença rica (`PresenceInput`, `bot.setPresence`, `bot.rotatePresence`) e
suporte declarativo a `cacheSweepers`, `discovery` (`Yuzuha.fromDiscovery` e
resolução em `login()`) e inspeção `client` no `yuzuha doctor`.

A atualização 0.6.0 expande a ergonomia nativa, internacionalização, plugins e
observabilidade operacional: ela introduz `MessageCatalog`, `DEFAULT_MESSAGES` e
resolução multi-idioma síncrona/assíncrona (`messages`, `locale`, `ctx.locale`,
`ctx.t`) cobrindo argumentos, ajuda, guardas e moderação; adiciona tipos de
argumento registráveis (`bot.argumentType`, `arg.custom<T>`, `parseArgumentsAsync`,
`parseFlagsAsync`), builders nativos ricos (`arg.channel`, `arg.role`,
`arg.member`, `arg.url`, `arg.enum`) e estado local tipado por execução
(`YuzuhaLocals`, `ctx.locals`, `options.context`); amplia cooldowns com escopos
(`user`, `channel`, `guild`, `global`), múltiplos usos (`uses`) e `bypass`, além
de `owners`, `devGuilds`, `ownerOnly`, `devOnly`, `gate`, `helpRenderer`,
`allowBots` e `mentionPrefix`; entrega container DI tipado (`createServiceKey`,
`bot.provide`/`get`/`resolve`) e ciclo de vida completo de plugins (`dependsOn`,
`setup`, `teardown`, rollback atômico e `bot.unplugin`); e completa a operação em
produção com `MetricsSink`, exportador Prometheus zero-dependency em
`yuzuha/metrics`, `bot.health()`, `startHealthServer` (`--health-port` /
`--health-host` na CLI) e `GuildSettings` com cache em memória e `guildPrefix`.

A atualização 0.5.0 reformula a camada de persistência e introduz os ports
distribuídos: `MemoryStore` usa snapshots estruturais copy-on-write e
validação incremental restrita às fatias/chaves sujas; `JsonStore` aceita
`JsonStoreOptions` (`flushMs`, `pretty`, `onError`, `timers`) com saída JSON
compacta por padrão, coalescência de gravações concorrentes e métodos `flush()`
/ `close()`; `SQLiteStore` evolui para o schema 3 normalizado em tabelas
(`yuzuha_meta`, `yuzuha_variables`, `yuzuha_raw_variables`, `yuzuha_cases`,
`yuzuha_schedules`, `yuzuha_schedule_history`) com migração transacional
automática a partir do schema 2, statements preparados em cache, `readVariable`
e `queryVariables` diretos em SQL e claims atômicas (`claimDueSchedules` /
`recoverSchedules`) integradas ao `Scheduler` e inspecionáveis em modo somente
leitura na CLI. Para clusters e Redis, entrega os ports injetáveis `RateLimiter`
(`MemoryRateLimiter`) e `Lock` / `LockLease` (`MemoryLock`), além do benchmark
`benchmarks/store-throughput.mjs` (10k–100k variáveis).

A atualização 0.4.0 foca em eficiência do despacho em bots grandes e
observabilidade/erros tipados: ela deduplica consultas em `FluxerTransport.member`
com ordenação numérica de snowflakes sem `BigInt`, adiciona `MemberMemo` em
autorização/moderação e `MemberCache` opcional invalidado pelo gateway, roteia
`edit`/`delete`/`react` por rotas REST diretas, troca o polling de 1s do
scheduler por timer no próximo vencimento e recuperação espaçada, remove chaves
TTL expiradas sob demanda e em varredura incremental, introduz limites de
concorrência por servidor (`concurrency`), cache de prefixos dinâmicos
(`prefixCache`), despejo configurável em `rateLimits`, coletores com buffer
circular limitado (`maxBuffer`), pré-filtragem no gateway e lookup pré-compilado
de flags. Em erros e ciclo de vida, entrega `YUZUHA_ERROR_CODES`,
`isYuzuhaError`, subclasses tipadas (`ConfigError`, `StoreError`,
`TransportError`), `errorReply`, hooks (`onCooldown`, `onDenied`,
`onUnknownCommand`), `ErrorReportInfo` no terceiro argumento de `onError`,
política de retry com backoff/jitter/`retryOn`, `logger` estruturado compatível
com Pino, `currentExecution()` via `AsyncLocalStorage` e `destroy({ timeoutMs })`
com `handleSignals()` e handlers de falha fatal na CLI.

A atualização 0.3.0 isola o function mode da raiz e abre o canvas em processo:
`yuzuha/canvas` espelha `@napi-rs/canvas` com `createCanvas`,
`loadImage` via `HttpService` e `registerFonts`, enquanto o builder de cartões
vai para `yuzuha/canvas/card` como `createCard`. O runtime de scripts migra para
`src/functions/` atrás do port `ScriptEngine` (`src/ports/script-engine.ts`) —
bots com `code` ou `scriptEvent` instalam `engine: functions()` ou
`bot.useEngine(...)`, e a CLI injeta o engine sozinha. `bot.runtime`,
`enableFunctions()` e `YuzuhaOptions.limits` saem. A documentação passa a tratar
JS/TS como experiência principal e move os guias do function mode para
`docs/functions/`.

A atualização 0.2.0 completa os embeds: `url`, `timestamp`, `author`, ícones, alt
text em imagem e miniatura, campos incrementais e `$embedFromObject`. Mensagens
aceitam até 10 embeds, `tts`, `stickerIds`, `flags` e `allowedMentions`
com autorização (`MentionEveryone` e `SendTtsMessages`). `$fetchMessage` e
`$messages` devolvem os embeds recebidos em formato normalizado, com campos de
resposta somente leitura. O catálogo atual tem 471 funções. Detalhes em
[EMBEDS.md](EMBEDS.md). Gerada por `scripts/parity-matrix.mjs`, a
[matriz de paridade](PARITY-MATRIX.md) registra a cobertura segura e as exclusões;
eventos do function mode e controles de áudio estão integrados na 0.8.0.

A atualização 0.1.9 acrescenta `yuzuha/canvas`, um peer opcional baseado em
`@napi-rs/canvas` para cartões em JS/TS e function mode. O builder compõe texto,
imagens, formas, gradientes, sombras, badges e progresso e envia anexos pelo
contexto; o backend roda em processo filho com limites e cancelamento. As 12
funções `$canvas*` elevam o catálogo a 322. Sharp e Canvas compartilham um
orçamento de dois processos. O SDK permanece em 3.3.0 e o schema em 2; detalhes,
limites e validação estão em [CANVAS.md](CANVAS.md).

A atualização 0.1.8 amplia buscas com filtros do SDK, paginação de
fixadas por timestamp, paginação de usuários de reações e consulta individual
de membros de threads. O catálogo passa a 310 funções, preservando os exports
do SDK 3.3.0. A mesma revisão corrige
propagação de erros protegidos no JSON, validação de saída antes de persistir
operações de estado, autorização de expressões, endereços IPv6 e redirects no
HTTP, ciclo de vida dos leitores de streams, prazo monotônico do evaluator e
limpeza/admissão dos cooldowns. A deduplicação de mensagens deixa de varrer
cooldowns; a coleta só ocorre quando há expiração possível ou pressão de capacidade.
A entrega inclui as sete bases JS/TS da CLI e documenta os requisitos de
adaptação de recursos customizados em [VERSIONING.md](../VERSIONING.md).

A atualização 0.1.7 distribui o conteúdo preparado na 0.1.6 e acrescenta busca
por nome, alias e descrição em `yuzuha functions --search <termo>`, combinável
com os filtros e formatos existentes. Acrescenta 18 funções de controle de loops,
ordenação, regex, decimais e servidor; o catálogo passa a 306. SDK e schema
permanecem iguais.

A atualização 0.1.6 prioriza o custo de despacho: deduplicação circular,
prefixos reaproveitados, mensagens ignoradas sem contexto de execução,
cancelamento compartilhado, serviços/mapas sob demanda e tokenização simples
por trechos. Registro individual deixa de copiar o catálogo; carga/recarga
mantêm a transação de registro. Parser, evaluator, leituras pontuais em memória/JSON
e statements SQLite recebem otimizações verificadas contra a 0.1.5.

`yuzuha/music` reúne cliente Lavalink v4, filas limitadas e controles por servidor.
`MusicBackend` separa o serviço de players do protocolo de rede. `FluxerVoice`
usa o pacote oficial de voz sob demanda, sem reimplementar codec, gateway ou
LiveKit. `FluxerLavalinkBridge` implementa `MusicAudioOutput`: consome a saída
WebM/Opus do plugin `yuzuha-audio` fornecido em `bridges/lavalink/` e a publica
pelo SDK oficial. A ponte usa a conexão de voz do Fluxer e não depende de um evento
de fim no SDK de voz. O plugin usa a API pública do Lavalink 4.2.2, extração ritmada de
frames, I/O assíncrono e limite de saídas. A integração local verifica áudio
sintético e decoder reais; a publicação na sala LiveKit é simulada.
Contratos, ciclo de vida, capacidades e limites estão em [MUSIC.md](MUSIC.md).
Música é nativa nesta versão; o catálogo de scripts continua em 288 funções.
O refinamento inclui reconstrução automática de sessões perdidas com concorrência
limitada, preservação de sessões retomadas, balanceamento por carga, controles
pendentes limitados, edição/paginação de filas e buscas compartilhadas com
cancelamento independente. Uma sessão antiga não confirma transações de fila.

A atualização 0.1.5 acrescenta subcomandos e flags tipadas, ajuda e uso derivados
dos metadados, scaffolds com dependência npm e testes offline gerados. O helper
`createTestBot` reúne fixtures e um relógio controlável para cooldown, TTL e tarefas.
Grupos preservam suas restrições nos filhos e a recarga continua atômica.
O SDK permanece em 3.3.0, o schema em 2 e o catálogo em 288 funções.

A atualização 0.1.4 acrescenta autorização compartilhada para mutações de cargos,
canais e webhooks, eventos no function mode, cron com fuso IANA e concorrência
limitada, streaming/multipart e políticas HTTP por comando. Inclui manutenção de
estado, backups/restauração com simulação, otimizações de cópia nas transações,
CLI de lint/catálogos/cenários e 19 funções novas, totalizando 288. Os contratos
estão em [EVENTS.md](EVENTS.md), [SCHEDULER.md](SCHEDULER.md),
[HTTP.md](HTTP.md) e [STORAGE.md](STORAGE.md).

A atualização 0.1.3 acrescentou moderação de voz com casos, listagem de threads,
canais de link/avisos, perfis e contagens ao vivo, TTL e transações declarativas,
histórico e heartbeat de tarefas, cancelamento integrado e logs opcionais.
O editor inclui diagnósticos e catálogos JSON de plugins; benchmarks comparam
baselines e exercitam catálogos/payloads maiores e séries de memória.

A atualização 0.1.2 acrescentou mensagens diretas/encaminhamento/busca e cursores,
busca de membros e apelidos com autorização compartilhada, gestão de threads e
servidor, convites/vanity, clonagem de expressões e anexos binários/múltiplos.
Também inclui edição/pausa/retomada e retry configurável no scheduler,
transações de dados entre chaves, diagnóstico CLI offline, extensão VS Code
com metadados gerados e benchmarks locais reproduzíveis. O SDK continua em 3.3.0.

| Fase | Conteúdo | Aceite |
|---|---|---|
| A | Estrutura, entrypoints, dependência SDK e contratos | Instalação e tipos do SDK inspecionados; raiz sem parser |
| B | Framework nativo de comandos, eventos e plugins | Dispatch, aliases, guards, erros e recarga atômicos |
| C | Store e serviços de moderação | Persistência, concorrência e falha parcial testadas |
| D | Recursos do Fluxer | Usuários, cargos, canais, mensagens, threads, webhooks e convites com mocks |
| E | Function mode isolado | Parser, AST, runtime, 322 funções e ativação sob demanda |
| F | Agendamentos, HTTP e limites | Cron/fusos, concorrência, retry, recuperação, streaming/multipart e políticas de rede |
| G | CLI, exemplos e documentação | Scaffolds, lint/catálogos/cenários offline, manutenção de dados e guias nativos |
| H | Integração e empacotamento | Typecheck, testes, build, tarball e import de consumidor passam |

## Bases de bots na CLI

O gerador oferece simple, multifunctional, moderation, community, economy,
entertainment e utility, listadas por `yuzuha templates`. A multifuncional reúne
24 comandos raiz e subcomandos. Enquetes, regras, sugestões, notas e moedas
virtuais usam os serviços de estado; moderação usa autorização e casos existentes.
Todos os projetos incluem testes offline, JS/TS e function mode opcional.
Não há mudança no catálogo de funções ou no SDK. Veja [BOT-BASES.md](BOT-BASES.md).
