# Estado, falhas e execução

## Stores

O padrão é `JsonStore`. `XDG_DATA_HOME` só é aceito quando absoluto; um valor
relativo cai no fallback `~/.local/share`. Sem nome de bot, o caminho é:

```text
${XDG_DATA_HOME:-~/.local/share}/yuzuha/default/state.json
```

`new Yuzuha({ name: 'meu-bot' })` usa `yuzuha/meu-bot/state.json`.
Nomes aceitam letras ASCII, números, hífen e sublinhado. Escolha o caminho
completo com `new JsonStore('/caminho/state.json')`.

| Store | Persistência | Concorrência |
|---|---|---|
| `MemoryStore` | Somente memória | Fila de transações por instância |
| `JsonStore` | JSON, schema 2, arquivo temporário + fsync + rename | Uma instância escritora por arquivo |
| `SQLiteStore` | SQLite nativo do Node, schema v3 normalizado e WAL | Transações `BEGIN IMMEDIATE` e claims atômicas entre conexões/processos |

Os stores só abrem no primeiro acesso: criar um bot ou rodar `check` não cria
estado. Pastas de dados novas usam modo `0700`; arquivos de estado usam `0600`
no Linux. Pastas existentes não têm permissões alteradas. Os testes usam
diretórios temporários e não acessam os dados reais do usuário.

O `JsonStore` mantém um snapshot em memória. Quando dois bots compartilham um
arquivo de propósito, compartilhe a mesma instância entre eles; não abra duas
instâncias nem dois processos escritores para o mesmo JSON. Nesses casos, use
SQLite.

`new JsonStore(caminho?, options?)` aceita `JsonStoreOptions` (validado com
`ConfigError` de código `JSON_STORE_OPTIONS`):

- `flushMs` (inteiro de `0` a `2147483647`, padrão `0`): controla a coalescência
  de escritas em disco. Com `flushMs: 0`, rajadas de `update` enfileiradas no
  mesmo lote compartilham um único commit atômico (arquivo temporário +
  `fsync` + `rename`) e só resolvem após a gravação em disco — com rollback do
  lote inteiro se o commit falhar. Com `flushMs > 0`, as atualizações confirmam
  imediatamente em memória e agendam um único flush em disco ao final da janela;
  se houver erro no flush assíncrono do timer, o estado permanece marcado como
  pendente para nova tentativa e `onError` é notificado.
- `pretty` (booleano, padrão `false`): por padrão o JSON é gravado em formato
  compacto (`JSON.stringify(state)`); passe `pretty: true` para indentar com dois
  espaços e quebra final (`JSON.stringify(state, null, 2) + '\n'`).
- `onError` e `timers`: hook opcional para falhas de flush disparadas por timer
  e timers customizáveis para testes determinísticos.

Chame `await store.flush()` para gravar de imediato qualquer estado pendente
em disco. `await store.close()` é idempotente: cancela timers pendentes, drena e
grava as alterações pendentes e recusa operações futuras (`read`, `readVariable`,
`update` e `flush`) com `StoreError('STORE_CLOSED', ...)`. Quando você injeta um
`JsonStore` configurado com `flushMs > 0` em `new Yuzuha({ store })`, continua
responsável por chamar `await store.close()` depois de `await bot.destroy()`
para garantir a gravação final.

Memória, JSON e SQLite atendem `ctx.data.*.get` por leitura pontual (`Store.readVariable(key, now)`):
a fila aguarda as operações anteriores, avalia o relógio de TTL dentro da operação
serializada e copia só o valor selecionado. `undefined` significa ausente ou
expirado; `null` é um valor persistente válido. `Store.read` continua fornecendo
snapshots completos do contrato `State` (schema 2), e stores próprios podem
implementar apenas `read` e `update`. No `SQLiteStore`, o `open()` prepara e
armazena em cache todos os `StatementSync` (limpos em `close()`), e `readVariable`
e `queryVariables` consultam diretamente `yuzuha_variables` e
`yuzuha_raw_variables` com filtragem de TTL em SQL, sem hidratar o estado completo.

```ts
import { defineCommand, SQLiteStore, Yuzuha } from 'yuzuha';

const store = new SQLiteStore('/caminho/dados/bot.sqlite');
const bot = new Yuzuha({ name: 'meu-bot', store });
bot.command(defineCommand({ name: 'ping', async run(ctx) { await ctx.reply('Pong!'); } }));
await bot.login();

process.once('SIGINT', async () => {
  await bot.destroy();
  await store.close();
});
```

O SQLite usa `node:sqlite`, disponível na versão mínima do Node. Essa API pode
emitir aviso experimental nas versões do Node em que ainda é experimental.
A importação é lazy: quem usa JSON não carrega SQLite. `busy_timeout` é de 5 s,
e `:memory:` é aceito para testes.

O armazenamento SQLite usa o **schema normalizado v3** com seis tabelas:
`yuzuha_meta`, `yuzuha_variables`, `yuzuha_raw_variables`, `yuzuha_cases`,
`yuzuha_schedules` (com índice `yuzuha_schedules_due_idx`) e
`yuzuha_schedule_history`. Bancos legados v2 (`yuzuha_state`,
`yuzuha_variable_index`, `yuzuha_variable_index_meta` e trigger
`yuzuha_variables_dirty`) são migrados atomicamente para v3 na primeira abertura
gravável (`SQLiteStore`), mantendo os comandos CLI somente leitura
(`yuzuha data stats/backup/restore` sem `--apply`) compatíveis com bancos v2 e v3
sem modificar bytes em disco. Operações `update()` aplicam sincronização por delta
entre o baseline lido e o estado validado, evitando reescrever tabelas não
alteradas. O contrato externo `State` permanece em `schema: 2`.

## Propriedade e encerramento

O bot fecha apenas o store que ele mesmo criou. Quando você passa `store` nas
opções, continua responsável por `close?.()`, depois de aguardar `destroy()`.
Assim, vários bots podem compartilhar uma instância de store sem que um deles
feche os recursos dos outros. A CLI assume o ciclo de vida da config e fecha o
store dela ao terminar `check`, `run` ou `dev`.

Uma chamada externa de `destroy()` impede novos despachos, retira o listener,
aguarda os comandos ativos, encerra o client e fecha o store próprio. O login
pendente recebe cancelamento. A operação é idempotente.

Quando `destroy()` é chamado pelo próprio comando, middleware ou hook, a promise
só reconhece o pedido de parada e deixa o handler terminar. A drenagem real
continua aguardando a conclusão do handler, e uma chamada externa pode
aguardá-la. Não feche um store injetado logo após esse reconhecimento interno
enquanto ainda houver comandos que dependem dele.

## Transações

```ts
const total = await store.update(state => {
  const next = Number(state.variables['total'] ?? 0) + 1;
  state.variables['total'] = next;
  return next;
});
```

O callback é **síncrono**: não faça requests nem use `await` dentro dele. Se ele
lançar erro, o estado não é confirmado. O estado resultante precisa respeitar o
schema e conter apenas valores JSON finitos, sem ciclos nem objetos de classe.
A validação do estado e a cópia do retorno acontecem antes do commit. Um retorno
impossível de clonar também recusa a atualização, sem confirmar os dados.
`read` entrega um snapshot isolado: modificá-lo não altera o store.

Em `MemoryStore` (e na camada em memória do `JsonStore`), `read` utiliza
snapshots estruturais copy-on-write (COW): leituras pontuais evitam clonar o
estado inteiro quando não há mutação, e objetos/fatias retornados são
materializados e isolados antes de deixar o store, permitindo inclusive mutação
pelo chamador sem corromper o estado interno. Da mesma forma, `update` rastreia
as chaves e fatias modificadas no rascunho da transação, valida apenas o que foi
tocado (ou a fatia inteira quando substituída) e aplica o patch somente após a
validação, cópia do retorno e confirmação do `commit`, preservando rollback
integral sem revalidar chaves intactas. `SQLiteStore` continua decodificando,
validando e serializando o snapshot completo por transação.

`STORE_ASYNC` identifica callbacks que retornam promise/thenable; `STORE_INVALID`
identifica estado produzido fora do schema. Esses erros não gravam a transação.

Arquivos malformados e schemas desconhecidos causam `STORE_CORRUPT`, e o arquivo
não é apagado nem reinicializado. Faça backup do JSON ou do banco. Para backup
de SQLite por cópia de arquivos, feche todos os escritores primeiro e preserve
os arquivos WAL/SHM quando existirem. Esta versão inicia em schema 2 e migra
automaticamente um estado schema 1 (sem `schedules`) na leitura; schemas futuros
não são reescritos.

## Variáveis, TTL e escopos

`ctx.data.guild`, `ctx.data.user` e `ctx.data.global` oferecem `get`, `set`,
`delete`, `update`, `expire` e `ttl`. O escopo `user` acompanha o autor e é
compartilhado entre servidores; `guild` pertence ao servidor atual. Os dados
são do bot e não sincronizam com o perfil do Fluxer.

```ts
await ctx.data.guild.set('evento', { aberto: true }, { ttlMs: 60_000 });
const restante = await ctx.data.guild.ttl('evento');
await ctx.data.guild.expire('evento', null); // Remove o prazo.
await ctx.data.userFor('123').update('pontos', n => Number(n) + 1, 0);
```

O TTL é um inteiro não negativo em milissegundos. Zero torna o valor ausente de
imediato; no instante exato da expiração, `get` devolve o fallback e `ttl`
devolve `-2`. Um valor persistente tem TTL `-1`. `expire` devolve `false` para
uma chave ausente ou já expirada e `true` ao alterar uma chave viva.
`expire(nome, null)` remove o prazo. `set` sem TTL substitui o valor por um
persistente. `update` preserva o prazo de uma chave viva e recria uma chave
expirada a partir do fallback, sem prazo. Uma transação usa um único instante
para todas as operações.

As expirações são timestamps absolutos em `state.variableExpirations`, campo
opcional compatível com o schema 2 antigo. Memória, JSON e SQLite compartilham as
mesmas regras. Não existe timer por chave: leituras isoladas (`get`/`ttl`)
filtram valores expirados sem gravar no disco, enquanto `get`, `update`, `ttl`,
`expire`, `delete` e `set` dentro de uma transação de escrita (`transaction`)
removem fisicamente as entradas vencidas tocadas na operação. Em execução contínua
após `bot.login()`, o bot também varre entradas vencidas em lotes incrementais
conforme `options.variables` (`sweepIntervalMs` de 100 a 86400000 ms ou `false`,
padrão `60_000`; `sweepBatch` de 1 a 10000, padrão `500`), ou manualmente via
`bot.sweepVariables()`. Alterar o relógio do sistema afeta o tempo restante.

`ctx.data.userFor(id)` e `tx.userFor(id)` escolhem outro usuário explicitamente.
Exigem um contexto de servidor e um ID de 1–128 caracteres sem espaços nas
extremidades. Não fazem requests nem verificam se o usuário ainda pertence ao
servidor. Em DM, `user` do próprio autor e `global` continuam disponíveis;
`guild` e `userFor` recusam a operação. A política de acesso aos dados do bot
continua sendo responsabilidade do comando.

## Transações de dados em scripts

`$setVar`, `$setGuildVar` e `$setUserVar` aceitam um TTL opcional como terceiro
argumento. `$ttlVar`, `$ttlGuildVar` e `$ttlUserVar` consultam o prazo;
`$expireVar`, `$expireGuildVar` e `$expireUserVar` alteram ou removem o prazo.

`$dataTransaction[operações]` recebe um array JSON de 1–100 operações declarativas:

```text
$dataTransaction[$jsonDecode[[{"op":"increment","scope":"guild","name":"saldo","delta":-10},{"op":"increment","scope":"user","userID":"123","name":"saldo","delta":10},{"op":"get","scope":"guild","name":"saldo"}]]]
```

Cada operação declara `op`, `scope` (`global`, `guild` ou `user`) e `name`.
`userID` é opcional apenas para `scope: "user"` e usa as regras de `userFor`.

| `op` | Campos adicionais | Retorno |
|---|---|---|
| `get` | `fallback?` | Valor ou fallback (`null` por padrão) |
| `set` | `value`, `ttlMs?` | `null` |
| `delete` | Nenhum | `null` |
| `increment` | `delta?` (1), `fallback?` (0) | Novo número |
| `expire` | `ttlMs` (número ou `null`) | Booleano |
| `ttl` | Nenhum | Milissegundos, `-1` ou `-2` |

O resultado é um array na mesma ordem das operações. `increment` exige números
finitos, inclusive no valor já salvo; para valores numéricos em scripts, use
`$jsonDecode[10]` em vez do texto `10`. Campos desconhecidos e operações
inválidas são recusados. Uma falha posterior desfaz também as alterações
anteriores e seus TTLs. O resultado é copiado antes do commit, e o orçamento de
saída do runtime é verificado dentro da transação: uma saída grande aborta toda
a atualização. Dados contendo `$...` permanecem texto. Não há callbacks de
script, `eval`, requests nem execução assíncrona dentro da transação.

## Casos e falhas parciais

Cada servidor recebe sua própria sequência `1, 2, 3`. O registro inclui ação,
alvo, moderador, motivo, instante e duração, quando aplicável. O store é lido
antes de uma ação com caso, para detectar um estado já inválido antes de tocar
na API.

Fluxer e disco não compartilham uma transação. Se a API confirmar a ação e o
caso falhar depois, o framework lança `PartialModerationError` com ação e alvo.
O usuário recebe uma mensagem dizendo que a ação aconteceu e que ele não deve
repeti-la. `$try` não captura essa situação. O callback `onError` recebe a causa
para diagnóstico.

Não há retry próprio de moderação. Uma falha de rede após o envio pode deixar o
resultado remoto desconhecido; confirme no servidor antes de executar de novo.
Um crash entre a ação e o registro também pode deixar a ação sem caso. Não existe
garantia de exactly-once entre o serviço remoto e o armazenamento local.

Por padrão, cooldown e deduplicação usam `MemoryRateLimiter` por processo, em
memória: IDs de mensagens são deduplicados por 60s (até 100000 entradas) e
cooldowns suportam até 100000 entradas ativas. Para coordenar múltiplas
instâncias, injete um `RateLimiter` distribuído em `YuzuhaOptions.rateLimiter`
(veja [FRAMEWORK.md](FRAMEWORK.md)).

## Agendamentos

Tarefas aceitam `paused`, `maxAttempts`, `retryDelayMs` e `retryBackoff`
opcionais no mesmo schema 2. `edit`, `pause` e `resume` são atualizações
atômicas e recusam tarefas reivindicadas. Uma claim identifica a execução: uma
conclusão atrasada não pode finalizar uma claim nova. A recuperação local não
libera tarefas ainda em execução naquele scheduler.

Tarefas de `$schedule` e `ctx.scheduler` ficam em `state.schedules` (tabela
`yuzuha_schedules` no SQLite). O `Store` expõe os hooks opcionais
`claimDueSchedules` e `recoverSchedules`: quando presentes (como no `SQLiteStore`),
o scheduler reivindica até `concurrency` tarefas elegíveis diretamente por
`UPDATE` SQL atômico — ordenadas por `(b.priority ?? 0) - (a.priority ?? 0)`,
`due` crescente e ordem de inserção, respeitando `globalConcurrency`, políticas
`missedRun: 'skip'` e cálculo de `nextDue` — e libera leases órfãs sem hidratar
variáveis, casos ou histórico; ticks ociosos ou saturados fazem apenas a
pré-checagem de leitura, sem lock de escrita. Stores sem esses hooks usam
automaticamente o caminho padrão via `store.read` e `store.update`. Uma tarefa
repetível avança `due` pelo intervalo e não acumula execuções perdidas.

Falhas operacionais são tentadas de novo por padrão após 30 segundos, até cinco tentativas. Uma tarefa
que estava em execução quando o processo morreu fica com um `runningAt` antigo;
após cinco minutos, `recover` a libera. Durante a execução, o heartbeat renova
`runningAt` a cada 100 segundos por padrão, o que impede a recuperação por outra
instância que compartilhe o mesmo store. O ciclo automático espaça a verificação
de órfãs por `Math.max(1000, Math.floor(leaseMs / 3))` (100 segundos por padrão),
sem escrita quando não existem tarefas vencidas; chamadas diretas a `recover()`
executam imediatamente. A execução é um novo despacho de mensagem no canal
original, com o autor original, e passa pelos mesmos guards e limites.

`new Scheduler(store, executar, { leaseMs, heartbeatMs, historyLimit, pollMs,
timers, onEvent, onError })` configura a instância. `leaseMs` precisa ser inteiro de pelo menos 3 ms,
e `heartbeatMs` positivo e menor que o lease. `historyLimit` aceita 1–10000
(padrão 1000). `onError` recebe falhas de manutenção, incluindo store/heartbeat;
sem hook, o stderr recebe apenas um código. O callback `executar(tarefa, signal)`
recebe cancelamento cooperativo. `stop` para novos ciclos e cancela execuções;
`await drain()` aguarda a finalização e o registro. O bot faz ambos em `destroy`.

O histórico em `state.scheduleHistory` registra o snapshot da tarefa, o ID da
claim, início/fim, `success`, `retrying` ou `failed`, o código de erro e a
indicação de retry. `history()` e `failed()` retornam cópias;
`retry(idDaExecução, due?)` cria uma nova tarefa a partir de uma falha
operacional terminal. Guards e moderação aplicada ou parcial recusam reexecução.
A retenção é limitada e não equivale a um arquivo permanente de auditoria. O
snapshot inclui a entrada original do comando; os códigos de erro não incluem
mensagem nem stack da exceção.

Scripts usam `$scheduleHistory`, `$failedSchedules` e `$retrySchedule`, sempre
restritos ao autor e ao servidor atuais. As APIs nativas aceitam um
`ScheduleAccess` opcional para aplicar a mesma restrição. IDs de execução e de
tarefa são distintos.

O JSON continua com uma instância escritora por arquivo; o SQLite coordena
escritores por transação. O agendador não é um sistema de fila distribuído e não
garante exatamente uma execução se o processo cair depois do efeito remoto.

## Confiança e limites

O interpretador não usa `eval` nem `Function`; ele só chama funções do registro.
As funções nativas JS/TS, a config e os arquivos de comando são código confiável
com as permissões do processo. Não importe plugins ou comandos de fontes não confiáveis.

Limites padrão por execução:

| Limite | Valor |
|---|---|
| Tamanho do script | 100000 caracteres |
| Profundidade do parser | 64 níveis |
| Chamadas de função | 10000 |
| Profundidade do runtime | 64 níveis |
| Texto intermediário/resultado por avaliação | 100000 caracteres |
| Prazo cooperativo | 10 segundos |

`new Yuzuha({ limits: { calls: 500, timeoutMs: 3000 } })` altera os limites de
runtime. O prazo é verificado antes e depois de funções e durante avaliações; ele
não interrompe uma promise pendurada, um loop síncrono de plugin nem um request
já enviado. O prazo usa relógio monotônico e não muda com ajustes de `Date.now`.
Funções nativas que esperam I/O podem usar `call.wait(promise)` para não consumir
o prazo; esperas sobrepostas descontam o tempo uma única vez. Coletores e `$http`
já fazem isso. O prazo não é um sandbox de CPU/memória nem um mecanismo de
cancelamento de API.

Guards de moderação consultam membros e cargos atuais via REST. Entre a checagem
e a chamada, as permissões ainda podem mudar; o Fluxer decide a autorização
final. Permissões de administrador não ignoram a hierarquia de cargos; só o dono
ignora a hierarquia do autor. O bot continua sujeito à própria hierarquia.

## Rede e privacidade

Não há telemetria, analytics nem serviço próprio do Yuzuha. `login` conecta ao
gateway e à API da instância configurada no Fluxer.js. As ações enviam apenas os
payloads ao Fluxer; os casos ficam no store escolhido. O discovery via
`Client.fromDiscovery` faz a consulta de rede quando chamado explicitamente.
Tokens ficam no ambiente ou no `.env` e não entram no store.

Respostas, envios e edições pelo `FluxerTransport` usam `allowedMentions` sem
pings de usuários, cargos, everyone ou autor respondido. Operações feitas
diretamente em `bot.client` seguem as opções e os padrões do SDK original.

## Manutenção, estatísticas e backups

`StateMaintenance` recebe um store e funciona offline em memória, JSON e SQLite:

```ts
import { StateMaintenance, SQLiteStore } from 'yuzuha';
const store = new SQLiteStore('./bot.sqlite');
const maintenance = new StateMaintenance(store);
const stats = await maintenance.stats();
let cursor: string | null = null;
do {
  const batch = await maintenance.cleanupExpired({ limit: 100, cursor });
  cursor = batch.cursor;
} while (cursor !== null);
const backup = await maintenance.backup();
const preview = await maintenance.restore(backup, { policy: 'replace' });
// Confirme a aplicação somente depois de revisar preview.
await maintenance.restore(backup, { policy: 'replace', dryRun: false });
await store.close();
```

As estatísticas incluem variáveis vivas e expiradas, metadados órfãos de TTL,
casos, tarefas pausadas e ativas, histórico e bytes do JSON compacto em UTF-8.
`jsonBytes` não representa o tamanho físico do SQLite, do WAL nem do arquivo
formatado.

A limpeza examina até `limit` entradas de TTL por chamada (1–10000, padrão 100),
apaga valores vencidos e metadados órfãos e devolve `scanned`, `removed`,
`orphanExpirationsRemoved` e `cursor`. O cursor é a última chave examinada em
ordem lexical; passe-o sem alterar, mesmo quando for uma string vazia.
`null` encerra a passagem. Chaves inseridas antes de um cursor já avançado e
valores que vencerem depois da passagem precisam de uma nova passagem.
A quantidade de mutações e entradas examinadas é limitada; `MemoryStore` e
`JsonStore` usam snapshots COW e validação incremental nas chaves alteradas,
enquanto `SQLiteStore` ainda carrega e serializa o estado completo, e a limpeza
em todos os stores continua ordenando as chaves de TTL disponíveis.
A limpeza não é um índice SQL ou uma operação de custo constante.

Em `Yuzuha`, `bot.sweepVariables()` reutiliza `StateMaintenance.cleanupExpired`
e mantém o cursor entre chamadas usando `sweepBatch` (1–10000, padrão 500).
Quando `options.variables` não é `false` e `sweepIntervalMs` não é `false`,
`bot.login()` inicia um timer periódico via `options.timers` que chama
`sweepVariables()` a cada `sweepIntervalMs` (100–86400000 ms, padrão 60000 ms),
encaminha falhas para `onError` e encerra o timer e a varredura em andamento em
`destroy()` ou em falha de `login()`. O construtor de `Yuzuha` não inicia timers
em segundo plano, o que mantém os testes offline determinísticos.

O backup é um JSON de dados com `{ format: "yuzuha-state", version: 1, createdAt,
state }` que preserva variáveis, TTL, casos, tarefas e histórico. `createdAt` é
ISO UTC e os prazos de TTL permanecem timestamps absolutos: restaurar um backup
antigo não renova expirações. A API devolve o objeto isolado; a serialização e a
escrita do arquivo ficam a cargo do chamador ou da CLI.

`restore` exige uma política e usa `dryRun: true` por padrão. A simulação valida
os dados e calcula estatísticas de antes e depois, sem confirmar transação.
`dryRun: false` valida o destino de novo dentro da transação e só confirma
quando estado e retorno são válidos. Schema ou envelope desconhecido, IDs de
tarefa ou histórico duplicados, conflitos e dados corrompidos recusam a operação
inteira. O destino não é apagado para contornar corrupção.

- `replace`: substitui todo o estado pelo backup.
- `merge`: variáveis do backup prevalecem; um valor persistente remove o TTL
  anterior. Casos mantêm IDs e exigem um prefixo comum idêntico por servidor.
  Tarefas e histórico são unidos por ID, recusando conteúdos diferentes para o
  mesmo ID. Campos não relacionados do destino são preservados.

Criar backup ou restaurar exige tarefas sem `runningAt`/`claimID` ativos no
snapshot, e a restauração também exige um destino sem execuções ativas. Pare e
aguarde os schedulers antes de restaurar. O teste na transação protege claims já
presentes, mas não substitui interromper todos os processos escritores, que
poderiam iniciar outro trabalho após a restauração. O JSON mantém sua restrição
de uma instância escritora. O backup inclui entradas de comandos e dados do bot:
guarde-o com o mesmo cuidado do store original.

As transações copiam primitivos imutáveis diretamente e evitam uma cópia
redundante do resultado de `update`. Objetos continuam isolados em entradas,
retornos e snapshots; rollback, TTL e a recusa de callbacks assíncronos são
preservados. Um microbenchmark local aquecido de duas atualizações numéricas por
transação (5000 operações, 11 amostras, Node 26.8.2) mediu mediana de 50858,7
para 59746,7 operações/s. É uma medição local desse cenário, não uma promessa
de ganho para outros payloads, máquinas ou stores persistentes.

## Consultas por prefixo e cursor

```ts
const page = await ctx.data.guild.query({ prefix: 'ticket:', limit: 25 });
const next = page.nextCursor === null ? null : await ctx.data.guild.query({
  prefix: 'ticket:', limit: 25, after: page.nextCursor,
});
```

Cada entrada tem `name`, `value` e `ttlMs`: -1 significa persistente, e valores
positivos representam o tempo restante no instante da consulta. Entradas
expiradas são omitidas. O padrão de `limit` é 50, e aceita inteiros de 1 a 100.
`prefix` e `after` aceitam até 128 caracteres. O prefixo é literal, inclusive
`%` e `_`. Os nomes seguem a ordem ordinal UTF-16, igual a `Array.sort()` sem
callback. O cursor é exclusivo, e a página final retorna `nextCursor: null`.

```text
$setGuildVar[ticket:001;aberto]
$reply[$jsonEncode[$queryVars[guild;$object[prefix;ticket:;limit;25]]]]
```

Escopos aceitos: `guild` exige servidor, `user` consulta o autor atual e
`global` consulta variáveis globais. `ctx.data.userFor(id).query()` usa as mesmas
regras de acesso de `userFor`. Os resultados são cópias isoladas. Cada página é
um snapshot separado: exclusões ou inserções entre consultas podem alterar as
páginas seguintes, e não há cursor que congele o banco inteiro.

No SQLite (schema v3), `yuzuha_variables` é a fonte primária, com chave primária
`(scope, subject, name_key)` em hexadecimal UTF-16 (`WITHOUT ROWID`); chaves não
escopadas e expirações órfãs ficam em `yuzuha_raw_variables`. Tanto
`readVariable` quanto `queryVariables` consultam essas tabelas diretamente, com
filtragem de TTL (`expires_at IS NULL OR expires_at > ?`) em SQL e os
`StatementSync` em cache, sem hidratar o estado completo nem manter tabela ou
trigger de índice derivado. Escritas em `update()` e rollbacks transacionais
atualizam a tabela normalizada atomicamente na mesma transação.

Memória, JSON e stores customizados sem `queryVariables` varrem e ordenam o
snapshot. Os métodos `readVariable`, `queryVariables`, `claimDueSchedules` e
`recoverSchedules` em `Store` são opcionais; implementá-los exige preservar TTL,
ordem, escopos, limite, isolamento dos retornos e garantias de concorrência.

## Configurações tipadas por servidor (`GuildSettings` e `guildPrefix`)

`GuildSettings<T>` encapsula configurações JSON por servidor sobre qualquer
`Store` (`MemoryStore`, `JsonStore`, `SQLiteStore`) e combina leitura pontual
via `store.readVariable`, cache LRU+TTL em memória, mesclagem com `defaults`,
atualização parcial atômica (`patch`) e validação síncrona:

```ts
import { GuildSettings, guildPrefix, SQLiteStore, Yuzuha } from 'yuzuha';

const store = new SQLiteStore('./bot.sqlite');
let bot: Yuzuha;

const settings = new GuildSettings({
  store,
  defaults: {
    prefix: '!',
    modLogChannel: null as string | null,
    maxWarnings: 3,
  },
  namespace: 'settings',
  maxCacheEntries: 1_000,
  ttlMs: 300_000,
  validate(candidate) {
    if (!candidate.prefix || /\s/.test(candidate.prefix)) return 'Prefixo inválido.';
    if (candidate.maxWarnings < 1 || candidate.maxWarnings > 20) return false;
  },
  onChange(guildID) {
    bot?.invalidatePrefix(guildID);
  },
});

bot = new Yuzuha({
  store,
  prefix: guildPrefix(settings, '!'),
  prefixCache: { ttlMs: 300_000, max: 5_000 },
});
```

Opções de `GuildSettingsOptions<T>` (validadas com `ConfigError` de código
`GUILD_SETTINGS_OPTIONS`):

- `store`: instância de `Store`.
- `defaults`: objeto JSON plano clonado na construção e mesclado como base em
  todas as leituras (permitindo adicionar novas chaves padrão sem migrar registros
  existentes).
- `namespace` (padrão `'settings'`): compõe a chave dedicada
  `guild:<guildID>:__settings__:<namespace>`, isolada das consultas de
  `ctx.data.guild.query()`.
- `maxCacheEntries` (padrão `1_000`) e `ttlMs` (padrão `300_000` ms): controlam o
  cache LRU+TTL protegido por épocas; `0` em qualquer um deles desativa o cache.
- `now`: relógio opcional compartilhado pelo cache e por `store.readVariable`.
- `validate(candidate)`: função síncrona executada dentro da transação antes de
  confirmar `set` ou `patch`. Retornar `false`, uma mensagem `string` ou lançar
  exceção aborta a escrita com `YuzuhaError('GUILD_SETTINGS_INVALID', ...)` sem
  alterar o store nem o cache.
- `onChange(guildID, next)`: chamado após `set`, `patch` ou `reset` confirmados,
  recebendo `next` congelado (`Readonly<T>`).

Métodos de `GuildSettings<T>`:

| Método | Comportamento |
|---|---|
| `get(guildID)` | Retorna cópia isolada mesclando `defaults` + persistido via `store.readVariable` (ou `store.read`) e alimenta o cache LRU+TTL |
| `set(guildID, value)` | Valida e grava a configuração completa do servidor, atualiza o cache e dispara `onChange` |
| `patch(guildID, partial)` | Aplica atualização parcial **atômica** dentro de `store.update`, impedindo perda de campos em escritas concorrentes |
| `reset(guildID)` | Remove a chave customizada do servidor, restaura `defaults`, atualiza o cache e dispara `onChange` |
| `invalidate(guildID?)` | Descarta a entrada em cache de um servidor específico ou limpa todo o cache quando omitido |

`guildPrefix(settings, fallback = '!')` adapta `GuildSettings` diretamente para
`YuzuhaOptions.prefix`: em mensagens diretas (`!message.guildID`) devolve
`fallback` sincronamente, sem tocar no store, e em servidores lê
`(await settings.get(message.guildID)).prefix ?? fallback`. Conectando
`onChange: guildID => bot.invalidatePrefix(guildID)`, alterações feitas com
`set`, `patch` ou `reset` refletem imediatamente no próximo comando do servidor.
