# API pública

Os exports suportados são `yuzuha` (nativo), `yuzuha/functions` (function mode),
`yuzuha/sdk`, `yuzuha/testing`, `yuzuha/tooling` (auxiliares de editor),
`yuzuha/metrics` (exportador Prometheus sem dependências) e
`yuzuha/music` (Lavalink, filas e voz opcional).
As assinaturas completas estão nas declarações TypeScript distribuídas em
`dist/`; este guia explica os contratos usados pelos comandos e extensões.

## Bot

`Yuzuha` e `Bot` são a mesma classe. `bootstrap(config)` cria uma instância,
executa `setup` e prepara o carregamento de `commands` para CLI ou para o
primeiro `login()` explícito.

| Opção de construção | Contrato |
|---|---|
| `name` | Nome do diretório de dados padrão; letras ASCII, números, `_` e `-` |
| `prefix` | String, array de strings ou função sync/async de `IncomingMessage` |
| `mentionPrefix` | Booleano (`false` por padrão); aceita `<@botID>` e `<@!botID>` (com ou sem espaço) como prefixos válidos quando `transport.botID` não é vazio |
| `allowBots` | Booleano (`false` por padrão); permite mensagens de outros bots continuando a ignorar `transport.botID` |
| `owners` | Lista de IDs de donos do bot (`bot.isOwner`, `ctx.isOwner`, `ownerOnly`) |
| `devGuilds` | Lista de IDs de servidores de desenvolvimento aceitos por `devOnly: true` |
| `gate` | Filtro `(message) => boolean \| Promise<boolean>` executado antes do roteamento/prefixo |
| `helpRenderer` | Função `(context: HelpRenderContext) => string` para formatar `bot.help`, `ctx.help` e a ajuda de grupos |
| `client` | Instância de `Client` do Fluxer.js |
| `clientOptions` | Opções do SDK quando o client não é fornecido |
| `discovery` | URL HTTP(S) ou `{ api, version? }` resolvida em `login()` via `Client.fromDiscovery` (sem `client` nem `clientOptions.instance`) |
| `transport` | Implementação de `Transport`; padrão `FluxerTransport` |
| `resources` | Implementação de `Resources`; padrão `FluxerResources` sobre o client |
| `store` | Implementação de `Store`; padrão `JsonStore` |
| `scheduler` | `Scheduler` próprio, `false` para desligar; padrão sobre o mesmo store |
| `lock` | Implementação síncrona ou assíncrona de `Lock` (`LockLease`) para coordenação de claims do scheduler |
| `http` | `HttpService` próprio, `false` para desligar; padrão seguro |
| `music` | `MusicManager` injetado, exposto em `ctx.music`; bot encerra seus players |
| `voice` | `NativeVoice` injetado, exposto em `ctx.voice`; bot encerra suas conexões |
| `limits` | Subconjunto de `calls`, `depth`, `output`, `timeoutMs` |
| `now` | Função que retorna epoch em ms para cooldown, dados e scheduler; padrão `Date.now` |
| `emoji` | Mapa nome → emoji exposto em `bot.emoji`/`ctx.emoji`; referência viva |
| `messages` | `Partial<MessageCatalog>` direto ou `{ defaultLocale?, locales? }` para sobrescrever mensagens de usuário |
| `locale` | Identificador de idioma ou função sync/async `(ctx) => string \| Promise<string>` resolvida antes do despacho |
| `memberCache` | `false` (padrão) ou `{ ttlMs, max?, now? }` para cache LRU+TTL em `FluxerTransport` com invalidação via gateway |
| `cacheSweepers` | `false` ou `{ messages?, members?, users? }` (`intervalMs` 100–86400000 ms) para limpeza periódica de caches do client |
| `rateLimits` | Opções de capacidade e janela do `MemoryRateLimiter` padrão (`maxCooldowns`, `onCooldownCapacity`, `maxDedupe`, `dedupeWindowMs`) |
| `rateLimiter` | Implementação síncrona ou assíncrona de `RateLimiter` para cooldowns e deduplicação distribuída |
| `sharding` | `boolean` ou `{ leaderShardID?, schedulerMode?: 'leader' \| 'all' \| 'disabled', ids?, count?, shardUtil? }` para expor `bot.shard`/`ctx.shard` e coordenar o scheduler entre shards |
| `config` | Objeto aninhado com opções de comportamento do bot (`owners`, `prefix`, caches, concorrência e hooks); campos repetidos no nível raiz prevalecem. `commands`/`setup` aninhados são consumidos por `bootstrap()` e pela CLI, não por `new Yuzuha()` |
| `variables` | `false` ou `{ sweepIntervalMs?, sweepBatch? }` para varredura periódica de variáveis expiradas após `login()` |
| `context(ctx)` | Fábrica sync/async chamada antes de `ctx.prepare()`, checks, middleware e eventos com contexto para popular `ctx.locals` |
| `onError(error, ctx?, info)` | Observação de falhas internas e operacionais com metadados congelados `ErrorReportInfo` |
| `onCommand(ctx, outcome)` | Observação do resultado de comandos encontrados |
| `onLog(record)` | Eventos estruturados opcionais, sem conteúdo/segredos automáticos |
| `logger` | `YuzuhaLogger` compatível com Pino (`createConsoleLogger`) ou `false` para silenciar fallbacks |
| `gatewayLogs` | `boolean` ou `{ debug?: boolean }` (`GatewayLogOptions`) para encaminhar eventos de gateway/shards a `onLog`/`logger` |
| `metrics` | Porta `MetricsSink` opcional (como `createPrometheusMetrics()` de `yuzuha/metrics`) |

`onCommand` recebe `success`, `guarded` ou `error` após o despacho; mensagens
ignoradas retornam `ignored` de `handle` e não chegam a esse hook.
Um middleware pode encerrar a cadeia sem executar o corpo; se não lançar erro,
o resultado continua `success`.

| Método | Resultado e uso |
|---|---|
| `Yuzuha.fromDiscovery(origin, options?, connectOptions?)` | Resolve endpoints via `Client.fromDiscovery` e retorna instância pronta para `login()` |
| `command(command)` | Registra um comando validado e retorna o bot |
| `argumentType(name, definition)` | Registra um `CustomArgumentType<T>` para `arg.custom<T>(name)` e retorna o bot |
| `isOwner(userID)` | Retorna `true` se `userID` consta em `options.owners` |
| `useEngine(engine)` | Instala o engine de function mode (`functions()` de `yuzuha/functions`) |
| `engine` | Engine de function mode instalado, quando presente |
| `shard` | `BotShard` com `id`, `ids`, `count`, `isLeader`, `shardIdForGuild`, `broadcastEval`, `fetchClientValues` e `respawn`, quando configurado ou anexado |
| `use(middleware)` | Acrescenta middleware e retorna o bot |
| `provide(key, value)` | Registra serviço tipado associado a `ServiceKey<T>` (`SERVICE_DUPLICATE` se repetido) e retorna o bot |
| `hasService(key)` | Informa se `ServiceKey` possui valor registrado |
| `get(key)`, `resolve(key)` | Lê serviço tipado (`SERVICE_MISSING` se ausente em `get`; `undefined` em `resolve`) |
| `plugin(plugin)` | Instala funções, comandos, eventos, middleware e `setup`; retorna `this` ou `Promise<this>` para `AsyncYuzuhaPlugin` |
| `unplugin(name)` | Desinstala um plugin após `teardown`, removendo seus artefatos (`PLUGIN_NOT_FOUND` / `PLUGIN_DEPENDENCY`) |
| `on(event, listener)`, `once(event, listener)` | Registra callback tipado do SDK, com erros e encerramento rastreados |
| `off(event, listener)` | Remove as inscrições do callback |
| `event(defineEvent(...))` | Registra uma definição de evento |
| `load(directory, replace = true)` | Valida a pasta e substitui tudo; `false` acrescenta |
| `reload(directory)` | Troca só os comandos daquela pasta |
| `listCommands()` | Snapshot das definições, sem duplicar aliases |
| `help(path?, prefix?)` | Catálogo visível ou ajuda detalhada de um comando/subcomando |
| `handle(message)` | Despacho manual; retorna `Promise<DispatchResult>` |
| `health()` | Snapshot imutável `HealthReport` (`'starting' \| 'ok' \| 'closed'`) |
| `sweepVariables()` | Executa um lote incremental de limpeza de variáveis expiradas |
| `startCacheSweepers()`, `stopCacheSweepers()` | Inicia (retornando removedor idempotente) ou para/drena os sweepers periódicos de `cacheSweepers` |
| `login(token?)` | Usa o argumento ou `FLUXER_BOT_TOKEN`; só aqui conecta |
| `destroy()` | Aguarda handlers, encerra client e store próprio; idempotente |

`client`, `transport`, `store`, `runtime` e `signal` ficam acessíveis. `signal` é
abortado quando o encerramento começa. `login` após
`destroy` falha com `BOT_CLOSED`; mensagens novas após o início do encerramento
são ignoradas. O bot não fecha um store injetado; a CLI fecha o store da config.

Chamadas externas de `destroy` aguardam o encerramento completo. Se o próprio
comando, middleware ou hook chamar `destroy`, ele solicita a parada e recebe
confirmação imediata para poder terminar; o encerramento efetivo aguarda esse
retorno, e um login pendente é cancelado. Não trate essa confirmação
dentro do handler como se todos os recursos já estivessem fechados.

## Cluster multi-bot (`YuzuhaCluster`)

`YuzuhaCluster<TMeta>` supervisiona vários bots `Yuzuha` com tokens
independentes no mesmo processo sobre `ClientCluster` (`@fluxerjs/core/cluster`),
sem guardar tokens em memória inspecionável.

| Opção (`YuzuhaClusterOptions<TMeta>`) | Contrato |
|---|---|
| `createBot(runtime, meta?)` | Fábrica sync/async que retorna `Yuzuha` construído sobre `runtime.client` (mutuamente exclusivo com `botOptions`) |
| `botOptions` | Objeto `Omit<YuzuhaOptions, 'client' \| 'clientOptions'>` ou função `(runtime, meta?) => ...`; quando `store` e `name` são omitidos e `runtime.id` é válido, usa `name: runtime.id` |
| `setup(bot, runtime, meta?)` | Hook executado antes do login para registrar comandos, plugins e eventos por runtime |
| `suppressBetaWarning` | Suprime o aviso beta de `ClientCluster` no processo; padrão `true` |

| Método / Propriedade | Contrato |
|---|---|
| `add(input)` | Cria/configura o `Yuzuha`, conecta o runtime (`id`, `token`, `discovery? \| clientOptions? \| client?`, `meta?`, overrides locais e `signal?`) e retorna `YuzuhaClusterEntry<TMeta>` |
| `addAll(inputs)` | Conecta vários runtimes em paralelo via `Promise.allSettled` sem abortar os saudáveis se um falhar |
| `restart(id, { token, signal?, timeoutMs? })` | Encerra o `Yuzuha` e o `Client` atuais e reconstrói o runtime com novo token preservando a receita não sensível (recusa `client` pré-construído com `CLUSTER_OPTIONS`) |
| `remove(id, { timeoutMs? })` | Cancela login pendente ou executa `bot.destroy()` + `cluster.remove(id)`; retorna `boolean` |
| `destroy({ timeoutMs? })` | Encerra todos os bots e runtimes de forma idempotente e bloqueia novas adições com `CLUSTER_CLOSED` |
| `handleSignals(options?)` | Registra `SIGINT`/`SIGTERM` (ou `signals` customizados) para encerrar todo o cluster e devolve um removedor idempotente |
| `size`, `has(id)`, `get(id)`, `values()`, `runtimeValues()` | Inspeção e iteração sobre `YuzuhaClusterEntry<TMeta>` (`id`, `bot`, `client`, `runtime`, `status`, `lastError`, `meta`) |
| `on`, `once`, `off` (`YuzuhaClusterEvents`) | Eventos tipados `runtimeAdded`, `runtimeReady`, `runtimeRemoved` e `runtimeError` |

## Comandos e argumentos

`defineCommand` preserva a definição recebida no formato de array e normaliza
schemas de objeto `arg.*` para esse formato. Schemas inferem os tipos de
`ctx.args.get/require`, também em `bot.command(...)` direto. A validação efetiva
acontece ao registrar ou carregar o comando. Veja o [guia nativo](NATIVE.md).

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'lembrar',
  aliases: ['lembrete'],
  guildOnly: true,
  cooldown: '5s',
  args: [
    { name: 'tempo', type: 'duration', required: true },
    { name: 'texto', type: 'string', rest: true, required: true },
  ],
  async run(ctx) {
    await ctx.reply(
      String(ctx.args.get('tempo')) + ' ms: ' + String(ctx.args.get('texto')),
    );
  },
});
```

Esse exemplo valida a duração e responde; não agenda um lembrete.
`duration` retorna milissegundos. Em `cooldown`, durações (`string | number`) ou
`CooldownOptions` (`{ duration, scope?, uses?, bypass? }`, onde `scope` é
`'user' | 'channel' | 'guild' | 'global'`) definem a janela de uso; metadados
inválidos lançam `YuzuhaError` (`COMMAND_METADATA`).

Campos: `name`, `aliases`, `description`, `code` ou `run`, `guildOnly`,
`ownerOnly`, `devOnly`, `permissions`, `botPermissions`, `cooldown`, `args`,
`flags`, `subcommands`, `examples`, `checks`, `middleware`, `hidden`, `http` e `file`.
`hidden` omite da ajuda, mas não bloqueia execução. `file` identifica a origem
dos diagnósticos e é preenchido pelo loader.

Grupos podem ter somente `subcommands`, sem `code`/`run`, e não declaram entrada
posicional ou flags próprias. Folhas recebem as restrições ancestrais; exemplos
e regras completas estão em [NATIVE.md](NATIVE.md). Os helpers `commandUsage`
e `commandHelp` produzem texto a partir de uma definição normalizada, sem
executar seus callbacks. Para resolver um caminho na árvore, use `bot.help`.

Tipos de argumento:

| Tipo | Valor no Map `ctx.args` |
|---|---|
| `string` ou omitido | Texto |
| `number` | Número finito |
| `integer` | Inteiro seguro |
| `user` | ID textual validado a partir de menção ou ID, sem buscar membro |
| `channel` | ID textual de canal validado a partir de `<#id>` ou ID |
| `role` | ID textual de cargo validado a partir de `<@&id>` ou ID |
| `member` | `MemberInfo` resolvido no servidor via `resources.users.member` (ou `transport.member`) |
| `url` | Instância `URL` validada contra `protocols` (`http:`/`https:` por padrão), sem credenciais/`javascript:`/`data:` |
| `enum` | Texto validado de forma case-sensitive contra `choices` não vazio |
| `duration` | Milissegundos inteiros positivos |
| `boolean` | Booleano convertido de true/false, yes/no, sim/não/nao ou 1/0 |
| `custom` (`customType`) | Valor convertido por `CustomArgumentType.parse(raw, ctx)` registrado em `bot.argumentType` |

`required` exige presença; `choices` compara a representação textual;
`rest` junta os tokens restantes e só pode aparecer no último argumento.
`defaultValue`, `min`, `max` e `validators` também existem no formato de array.
Os checks rodam após a preparação e antes dos middlewares globais e locais;
`false` ou uma string recusam a execução. Veja [NATIVE.md](NATIVE.md).
Nomes e aliases são únicos, sem distinção entre maiúsculas e minúsculas.

## Contexto

| Membro | Contrato |
|---|---|
| `message` | Mensagem normalizada; `raw` pode guardar o objeto original |
| `authorID`, `guildID` | Autor e servidor; servidor vazio em DM |
| `command`, `input`, `tokens` | Definição, texto dos argumentos e tokens |
| `args` | ArgumentBag compatível com Map; get/require inferidos para schemas |
| `flags` | Flags declaradas e convertidas; get/require inferidos para schemas |
| `now()` | Epoch em ms pelo relógio configurado; use para cálculos de prazo |
| `locals` | Objeto isolado da execução (`YuzuhaLocals`), extensível via `declare module 'yuzuha'` |
| `vars` | Map local daquela execução |
| `reply(stringOuPayload)` | Retorna o ID da resposta |
| `send`, `edit`, `delete`, `react` | Helpers do transporte, usando o canal/mensagem atuais como padrão |
| `expire(messageID, ttlMs, channelID?)` | Agenda a exclusão de uma mensagem existente no timer do bot |
| `purge(count, { of? })` | Apaga as últimas mensagens do canal (1–1000, `of` por autor) com a mensagem do comando fora da contagem; devolve `{ deleted, via }` |
| `emoji` | Mapa nome → emoji de `YuzuhaOptions.emoji`, compartilhado com `bot.emoji` |
| `locale`, `t(key, ...args)` | Idioma resolvido (`'pt-BR'` por padrão) e tradutor tipado do catálogo ativo |
| `client`, `nativeMessage` | Client real e mensagem original opcional do SDK |
| `shard` | `BotShard` espelhado de `bot.shard`, quando sharding está ativo |
| `mod` | ban/kick/timeout/unban/move/mute/deafen com registro de caso por padrão |
| `resources` | Contratos nativos de usuários, cargos, canais, mensagens, coletores, webhooks, emojis, threads e convites |
| `scheduler` | Agendador persistente; lança `NATIVE_UNAVAILABLE` se desligado |
| `http` | Cliente HTTP seguro; lança `NATIVE_UNAVAILABLE` se desligado |
| `data.guild/user/global` | get/set/delete/update/expire/ttl atômicos por escopo |
| `data.userFor(id)` | Dados de outro usuário; exige contexto de servidor |
| `data.transaction(callback)` | Transação síncrona entre chaves e escopos, com rollback |
| `members` | search e setNickname com autorização compartilhada |
| `assert(condition, message)` | Lança GuardError quando a condição é falsa |
| `signal` | AbortSignal cooperativo do encerramento |
| `executionID` | Identificador de correlação, compartilhado com a claim em agendamentos |
| `requireGuild()` | Retorna o ID do servidor ou lança `GuardError` |
| `isOwner()` | Retorna `true` se `authorID` consta em `options.owners` |
| `requirePermission(name, bot?, message?)` | Verifica permissão de servidor do autor ou bot |
| `cooldown(durationOrOptions, message?)` | Reivindica cooldown (`string \| number \| CooldownOptions`, retorno `void \| Promise<void>`) |
| `moderate(action, target, reason, options?)` | Executa moderação; retorna caso se `record` |
| `case(id)` | Consulta caso do servidor, ou `undefined` |
| `variable(scope, name, fallback?)` | Lê valor JSON |
| `setVariable(scope, name, value, options?)` | Persiste valor JSON com TTL opcional |
| `deleteVariable(scope, name)` | Remove valor persistente |
| `lastCase` | Último caso criado com sucesso na execução |
| `get(key)`, `resolve(key)` | Lê serviço tipado registrado no bot (`SERVICE_MISSING` ou `undefined`), herdado por `EventContext` |
| `store`, `transport`, `help()` | Contratos compartilhados e ajuda |

`moderate` aceita `ban`, `kick`, `timeout`, `unban`, `move`, `mute`, `deafen` e
opções `record`, `duration` em ms, `deleteMessageDays` de 0 a 7, `channelID` para
movimento e `enabled` booleano para mute/deafen. Todas as ações exigem motivo.
A camada de moderação continua verificando permissão e hierarquia mesmo que
o comando não tenha guards declarativos.

Escopos de variável: `global`, `guild` e `user`. O escopo de usuário é global
ao store para aquele autor, não uma combinação automática servidor+usuário.

## Recursos, agendador e HTTP

`Resources` agrupa contratos por área. O bot cria a implementação Fluxer; para
testes, `mockResources` simula só as áreas necessárias.

```ts
import type { Resources } from 'yuzuha';

async function exemplo(resources: Resources, guildID: string) {
  const membros = await resources.users.members(guildID, 10);
  const canais = await resources.channels.list(guildID);
  const emojis = await resources.expressions.emojis(guildID);
  return { membros, canais, emojis };
}
```

Os retornos são objetos serializáveis, não classes do SDK. As áreas e assinaturas
estão em `src/ports/resources/` e nas declarações distribuídas; a referência de
uso em scripts fica em [FUNCTIONS.md](functions/FUNCTIONS.md).

Implementações próprias de `MessagesResources` precisam fornecer `pinnedPage`
e `reactionUsersPage`; `ThreadsResources` inclui `member`. Os retornos mantêm
os metadados de paginação e de associação definidos nesses ports. Para fixtures,
`mockResources` continua aceitando overrides parciais, sem implementar áreas
que o teste não utiliza.

| Classe | Contrato |
|---|---|
| `FluxerResources` | Implementação sobre `Client`; criada pelo bot |
| `Scheduler` | `add`, `cancel`, `list`, `edit`, `pause`, `resume`, `history`, `failed`, `retry`, `tick`, `recover`, `start`, `stop`, `drain` |
| `HttpService` | `request({ method, url, body?, headers?, signal? })` retorna corpo textual; `requestBytes` retorna `HttpResponse<Uint8Array>`, ambos com `status`, `ok`, `headers` e `body`; `withSignal` cria uma visão com cancelamento |

`ScheduleInput` exige `guildID`, `channelID`, `authorID`, `command` e `due`;
`input` e `interval` completam a tarefa. `HttpOptions` aceita `timeoutMs`,
`maxBytes`, `maxRequestBytes`, `allowedHosts`, `allowPrivate`, `fetch` e `signal`. HTTP e collectors
obtidos por `ctx` recebem o sinal de encerramento automaticamente.
`SchedulerOptions` configura `leaseMs`, `heartbeatMs`, `pollMs` (1–3600000 ms,
padrão 30000 ms), `timers`, retenção e hooks; histórico, recuperação e
reexecução estão descritos em [STORAGE.md](STORAGE.md) e [SCHEDULER.md](SCHEDULER.md). `mockResources` está em
`yuzuha/testing` e falha com `NATIVE_UNAVAILABLE` em áreas ou métodos ausentes.
Aceita overrides parciais por método, tipados por `MockResourceOverrides`.

### Contratos acrescentados na 0.1.4

- `bot.scriptEvent(ScriptEventDefinition)` e `plugin.scriptEvents` registram
  todo evento seguro do SDK (exceto `debug` e `webauthnCredentialsUpdate`).
  `EventContext` estende o contexto com `event` imutável;
  `ScriptEventData`, `ScriptEventName` e `EventContextOptions` são públicos.
  Campos ausentes são `null`; acesso à mensagem depende do payload real.
  Veja [EVENTS.md](EVENTS.md).
- `Scheduler.addCron(CronScheduleInput)` aceita expressão, timezone e
  política de atraso. `parseCron`, `nextCron` e `assertTimezone` também são
  exportados. `SchedulerOptions.concurrency` limita workers da instância;
  `RetryPolicy.retryJitter` adiciona variação ao backoff.
  Veja [SCHEDULER.md](SCHEDULER.md).
- `HttpService.stream(HttpRequest)` retorna `HttpStreamResponse`;
  `multipart` recebe `HttpMultipartPart[]`. `withPolicy(HttpPolicy)` aplica
  restrições aos limites e hosts do pai; comandos e eventos aceitam `http`.
  Veja [HTTP.md](HTTP.md).
- `new StateMaintenance(store)` expõe `stats`, `cleanupExpired`, `backup` e
  `restore`. `StateBackup` usa versão própria e `RestoreOptions` exige política
  de conflito; o padrão é simulação. Os tipos de opções e relatórios são
  exportados na raiz. `GuildSettings` e `guildPrefix` oferecem configurações JSON
  tipadas por servidor com cache LRU+TTL e prefixos dinâmicos. Veja [STORAGE.md](STORAGE.md).
- `messages.preload` e `expressions.createEmojisBulk` usam lotes limitados;
  `EmojiCreateInput` e `EmojiBulkResult` são públicos. Recursos de contexto
  verificam autorização compartilhada para cargos, canais e webhooks.
  Veja [PARITY.md](PARITY.md) e [migração](../VERSIONING.md).

## Funções de script e plugins

Uma `FunctionDefinition` declara `name`, `aliases?`, `category`, `description`,
`usage`, `minArgs`, `maxArgs` e `execute(call)`.

```ts
import type { YuzuhaPlugin } from 'yuzuha';

export const saudacoes: YuzuhaPlugin = {
  name: 'saudacoes',
  functions: [{
    name: 'saudar',
    category: 'personalizado',
    description: 'Monta uma saudação.',
    usage: '$saudar[nome]',
    minArgs: 1,
    maxArgs: 1,
    async execute(call) {
      return 'Olá, ' + await call.text(0) + '!';
    },
  }],
};
```

Instale com `bot.plugin(saudacoes)` antes de carregar um script que use
`$saudar`. As funções recebem argumentos lazy, memoizados por chamada:
`arg(i)` preserva tipo, `text(i)` converte para texto, `all()` avalia em ordem.
`count` informa aridade e `ctx` dá acesso ao contexto. `wait(promise)` aguarda
uma operação externa sem consumir o prazo de `limits.timeoutMs`. O prazo usa
relógio monotônico; esperas simultâneas ou aninhadas descontam o intervalo
compartilhado uma única vez. Callbacks executados enquanto uma espera está
pendente continuam sujeitos às verificações de prazo.
`fresh(i)` reavalia o argumento, para funções de iteração; não compila texto
retornado por ele. `checkOutput(valor)` verifica saídas intermediárias e lança
`OUTPUT_LIMIT` quando necessário, inclusive dentro de `$try`.

Plugins podem fornecer arrays `commands`, `events` (com `defineEvent`),
`scriptEvents`, `middleware`, `dependsOn` (`readonly string[]`) e hooks
`setup(bot)` / `teardown(bot)` síncronos ou assíncronos. `createServiceKey<T>(description)`
cria chaves tipadas (`ServiceKey<T>`) para `bot.provide`/`get`/`resolve` e
`ctx.get`/`resolve`. Scripts no próprio plugin podem usar funções declaradas nele.
Nomes de plugins, funções e comandos não podem colidir em seus registros.
O registro valida o lote e `dependsOn` antes de aplicá-lo, faz rollback atômico
se `setup` falhar e remove os artefatos pertencentes ao plugin em `bot.unplugin(name)`.
Em `bot.destroy()`, os hooks `teardown` executam em ordem reversa (`LIFO`). Sobre o engine,
existem `bot.engine.registerAll(functions)`, `unregisterAll?(names)` e o port `ScriptEngine`.

`Runtime`, `registerBuiltins`, `parse` e `script` vêm de `yuzuha/functions`,
não da raiz. `Runtime` expõe `compile(source, file?)`, `execute(program, ctx)` e
`functions()`. Um runtime novo é vazio; `registerBuiltins(new Runtime())`
instala as funções internas. `parse` produz AST sem validar a presença
das funções. Prefira `compile` para um script executável. `script()` é um
identity helper tipado para deixar explícito que um comando usa `code`.

## Transporte e store

`Transport` define `botID`, `ping`, `reply`, `send`, `edit`, `delete`,
`react`, `member` e `moderate`. O adaptador retorna membros normalizados
com ID, permissões e hierarquia. Para anexos, collectors e APIs específicas,
use o SDK original por `bot.client`.

`Store` define `read(reader)`, `update(writer)` e `close?()`. Opcionalmente,
`readVariable(key, now)` recebe uma função de relógio, avaliada dentro da leitura
serializada, e oferece leitura isolada de um valor, retornando
`undefined` para ausente/expirado. Memória e JSON implementam essa capacidade;
stores próprios e SQLite continuam atendidos por `read`. `update`
recebe callback síncrono. Valores persistentes são JSON e o schema atual
é `2`, com `variables`, `cases`, `schedules` e campos opcionais
`variableExpirations`/`scheduleHistory`; estados schema `1` são migrados
na leitura. Consulte [STORAGE.md](STORAGE.md) antes de criar um adaptador.

## Música e voz

`yuzuha/music` exporta `LavalinkNode`, `MusicManager`, `MusicPlayer`, `TrackQueue`,
`FluxerVoice` e `FluxerLavalinkBridge`, além dos tipos de protocolo e ports. A referência de métodos,
limites, dependência de voz opcional e instalação do plugin de áudio está em
[MUSIC.md](MUSIC.md). O catálogo do function mode tem 459 funções.

## Servidor e decimais

`await ctx.guildFeatures()` retorna uma cópia das features do servidor atual.
Recursos customizados devem fornecer `GuildInfo.features`; a ausência é um erro
`NATIVE_UNAVAILABLE`, não uma lista vazia presumida.

`await ctx.leaveGuild()` pede a saída do bot pelo SDK. Exige contexto de
servidor e um autor identificado como dono; um bot que seja dono não pode sair.
A operação é opcional em `UsersResources.leaveGuild`. Falhas do transporte são
propagadas, sem repetição automática. O acesso direto ao recurso continua uma
operação nativa confiável; prefira o auxiliar autorizado do contexto.

`decimal(a, operador, b, casas?)`, `decimalCompare(a, b)` e
`decimalRound(valor, casas)`, exportados por `yuzuha`, operam sobre strings
decimais com até 1000 dígitos. Não aceitam expoente; retornam texto normalizado,
exceto a comparação, que retorna -1, 0 ou 1. Veja [operações de dados](functions/LANGUAGE-EXTENSIONS.md).

## Erros

| Classe/código | Significado |
|---|---|
| `YuzuhaError` | Erro base com `code` tipado (`YuzuhaErrorCode \| (string & {})`) para diagnóstico (inclui `PLUGIN_DEPENDENCY`, `PLUGIN_NOT_FOUND`, `SERVICE_DUPLICATE`, `SERVICE_KEY`, `SERVICE_MISSING`) |
| `TransportError` | Subclasse de `YuzuhaError` para falhas do transporte (`ROLES_UNAVAILABLE`, `CHANNEL_GUILD`, `VOICE_CHANNEL`, `MODERATION_ACTION`, `NOT_FOUND`, `API_ERROR`) |
| `StoreError` | Subclasse de `YuzuhaError` para falhas de persistência (`STORE_NAME`, `STORE_CLOSED`, `STORE_ASYNC`, `STORE_CORRUPT`, `STORE_INVALID`, `STORE_READONLY`) |
| `ConfigError` | Subclasse de `YuzuhaError` para configuração, opções inválidas e token ausente (`CONFIG_MISSING`, `CONFIG_INVALID`, `CLUSTER_OPTIONS`, `MEMBER_CACHE_OPTIONS`, `CACHE_SWEEPER_OPTIONS`, `DISCOVERY_OPTIONS`, `MESSAGES_OPTIONS`, `RATE_LIMIT_OPTIONS`, `LOCK_OPTIONS`, `SHARDING_OPTIONS`, `SHARDING_UNAVAILABLE`, `PREFIX`, `EMOJI_OPTIONS`, `ENGINE_INVALID`, `VARIABLE_SWEEP_OPTIONS`, `OPTIONS`, `TOKEN_MISSING`) |
| `CLUSTER_CLOSED` | Operação (`add`, `addAll`, `restart` ou `handleSignals`) chamada após `cluster.destroy()` |
| `SHARDING_UNAVAILABLE` | Operação exige `@fluxerjs/sharding` instalado ou processo supervisionado por `ShardingManager` |
| `ScriptError` | Erro com fonte, offset, arquivo, linha, coluna e `format()` |
| `GuardError` / `GUARD` | Condição de uso recusada; mensagem apropriada ao usuário |
| `PartialModerationError` / `MODERATION_PARTIAL` | API confirmou ação, mas o caso não foi salvo |
| `StopExecution` | Controle interno de parada de scripts |
| `EXECUTION_LIMIT` / `OUTPUT_LIMIT` | Orçamento do script excedido |
| `EXECUTION_ABORTED` | Cancelamento cooperativo; não capturado por `$try` |
| `NATIVE_UNAVAILABLE` | Client, recurso, agendador ou HTTP não foi fornecido |
| `HTTP_*` | URL, host, DNS, rede, timeout, redirecionamento, corpo ou JSON inválido |
| `SCHEDULE` / `SCHEDULE_*` | Entrada de agendamento inválida |

`YUZUHA_ERROR_CODES` exporta a lista somente leitura e ordenada de todos os
códigos conhecidos pelo framework, e `YuzuhaErrorCode` representa sua união.
Use `isYuzuhaError(error, ...codes)` para checar instâncias de `YuzuhaError` e
estreitar `error.code` sem perder compatibilidade com códigos personalizados:

```ts
import { ConfigError, StoreError, isYuzuhaError } from 'yuzuha';

if (error instanceof StoreError && isYuzuhaError(error, 'STORE_CORRUPT', 'STORE_INVALID')) {
  console.error(error.code, error.cause);
}
if (error instanceof ConfigError) {
  console.error(error.code, error.message);
}
```

No handler de erro, observe `cause` para a causa original.
Não repita automaticamente moderação após erro parcial. Mais detalhes e
limitações de prazo em [STORAGE.md](STORAGE.md).

## Consultas, streams e imagens

`ctx.data.guild.query({ prefix, after, limit })` e os escopos user/global retornam
`VariablePage`, com entradas copiadas, TTL e cursor por nome. `Store.queryVariables`
é opcional; veja custos do índice SQLite em [STORAGE.md](STORAGE.md).

`ctx.sendStream(source, { name, content?, description?, maxBytes?, timeoutMs? }, channelID?)`
aceita um ReadableStream de bytes, limita sua leitura e acumula antes do upload.
O retorno é o ID da mensagem; não transmite multipart continuamente pela rede.
Veja [IMAGES.md](IMAGES.md) para os limites e o módulo opcional `yuzuha/images`.
Para compor cartões, consulte [CANVAS.md](CANVAS.md) e os subpaths opcionais
`yuzuha/canvas` (API napi em processo) e `yuzuha/canvas/card` (builder isolado).

`yuzuha/images` exporta `transformImage`, `ImageTransform`, `ImageOptions` e
`ImageResult`. A raiz não importa Sharp. Não há funções de imagem registradas
implicitamente no function mode.


## Resolvers e motivos

`cleanReason(texto, { maxLength? })` limpa menções e trunca (512 por
padrão). `cdn`/`ctx.cdn` monta URLs do CDN (`avatar`, `banner`,
`guildIcon`, `memberBanner`, `emoji`, `sticker`, `asset(url, { size,
format })`); `users.bannerURL(userID, guildID?)` resolve o banner pelo
perfil. A base é configurável por `YuzuhaOptions.cdn.mediaBase`. `ctx.members.resolve`/`resolveUser`/`resolveBan` resolvem texto
livre em alvos com `status` `found`/`ambiguous`/`missing`;
`resolveUser('', { default: 'author' })` resolve o autor do contexto, inclusive
em DMs; veja a forma do resultado em [NATIVE.md](NATIVE.md).
