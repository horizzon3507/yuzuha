# Agendamentos

`ctx.scheduler` e `bot.scheduler` compartilham o mesmo serviço. As tarefas
guardam o autor e o servidor originais; funções de script só editam, cancelam e
reexecutam tarefas do próprio autor no mesmo servidor. Comandos agendados passam
de novo pelos guards e pelas permissões durante a execução.

## Cron e fuso horário

```ts
await ctx.scheduler.addCron({
  guildID: ctx.guildID,
  channelID: ctx.message.channelID,
  authorID: ctx.authorID,
  command: 'resumo',
  input: '',
  expression: '0 18 * * 1-5',
  timezone: 'America/Bahia',
  missedRun: 'run-once',
});
```

```text
$scheduleCron[0 18 * * 1-5;America/Bahia;resumo;;$object[missedRun;skip]]
```

Os cinco campos são minuto (0–59), hora (0–23), dia do mês (1–31), mês (1–12) e
dia da semana (0–7, domingo 0 ou 7). Você pode usar `*`, listas (`1,3,5`),
faixas (`1-5`) e passos (`*/15`, `10-50/10`). Nomes de meses e dias, segundos,
`@daily`, `L`, `W`, `#` e código JavaScript não fazem parte da sintaxe.

Quando dia do mês e dia da semana são ambos restritos, basta um dos dois
corresponder; se um campo começa com `*`, os dois precisam corresponder.
Expressões sem datas possíveis, fusos desconhecidos e cron junto com `interval`
são recusados antes de salvar. O serviço busca a próxima ocorrência em até oito
anos, e a ausência de ocorrência nessa janela produz `CRON_UNREACHABLE`. Se isso
acontecer depois de um handler bem-sucedido, a tarefa termina com esse código no
histórico, sem reexecução automática do handler.

O fuso precisa ser um nome IANA reconhecido pelo `Intl` do Node, como
`America/Bahia`, `America/New_York` ou `UTC`; deslocamentos como `+03:00` são
recusados. Minutos locais que desaparecem numa transição de horário de verão são
pulados, e minutos que aparecem duas vezes no recuo do relógio geram duas
ocorrências, com instantes UTC distintos. Atualizações da base de fusos do Node
podem alterar ocorrências futuras. O campo `after` de `addCron` define uma
referência explícita e exclusiva em milissegundos; o padrão é o relógio atual.

## Execuções perdidas e edição

`missedRun: 'run-once'`, padrão de `addCron`, executa uma vez ao encontrar uma
tarefa atrasada e avança para a primeira ocorrência posterior ao término.
`'skip'` descarta minutos já encerrados, mas uma ocorrência do minuto atual
ainda pode executar. Após uma indisponibilidade prolongada, não há replay de
todas as ocorrências perdidas. Tentativas operacionais de retry não são
descartadas por `skip`.

`edit(id, { cron, timezone, missedRun, ...retry }, access?)` atualiza uma tarefa
ociosa. Mudar a expressão ou o fuso recalcula o vencimento a partir do relógio
atual, exceto quando `due` é informado explicitamente. `cron: null` remove cron,
fuso e política; `interval: null` remove o intervalo. Para trocar intervalo por
cron, remova o intervalo na mesma edição. Pausa e retomada mantêm a política, e
a retomada pode receber um vencimento explícito. Uma tarefa com claim ativa
recusa edição, pausa e retomada.

## Concorrência e retry

```ts
import { MemoryLock, Scheduler } from 'yuzuha';

const scheduler = new Scheduler(store, execute, {
  concurrency: 4,
  globalConcurrency: 8,
  lock: new MemoryLock(),
  leaseMs: 300_000,
  heartbeatMs: 100_000,
  pollMs: 30_000,
});
```

`concurrency` limita os handlers simultâneos nesta instância, de 1 a 128, com
padrão 1. Ticks sobrepostos compartilham a execução já em andamento; um tick
posterior consulta as tarefas de novo. Cada worker reivindica sua tarefa numa
transação imediatamente antes de executar. Instâncias que compartilham um store
transacional não reivindicam a mesma tarefa ao mesmo tempo. SQLite é a opção
para processos concorrentes; stores JSON exigem um único processo escritor.

Para coordenar reivindicações entre vários processos com um lock distribuído
(por exemplo, Redis ou outro backend externo), injete `lock` (`Lock`) em
`SchedulerOptions` ou `YuzuhaOptions`:

- Antes de reivindicar no store, o worker chama
  ``lock.acquire(`schedule:${task.id}`, leaseMs)``. Se retornar `null`, a tarefa
  já está bloqueada por outra instância e o worker a ignora sem gravar no store.
- Durante a execução, o heartbeat chama `lease.renew?.(leaseMs)` antes de
  atualizar `runningAt`; se `renew` retornar `false`, o sinal da execução é
  abortado imediatamente.
- Após persistir conclusão ou retry (e também se a reivindicação for recusada,
  interrompida por `stop()` ou falhar), `lease.release()` é executado em
  `finally`.
- `recover()` também adquire `schedule:<taskID>` antes de limpar uma claim
  órfã e libera o lock ao terminar, evitando roubar tarefas com lease ainda ativa
  em outro processo.
- `MemoryLock` implementa `Lock` em memória (com TTL via `now`, exclusão mútua
  por chave e validação de token em `release`/`renew`) para desenvolvimento e
  testes; opções ou objetos de lock inválidos lançam `ConfigError` com código
  `LOCK_OPTIONS`. Veja também [FRAMEWORK.md](FRAMEWORK.md).

`globalConcurrency` limita de 1 a 128 as claims ativas no store compartilhado.
O padrão é omitido, o que preserva apenas o limite local. Todos os processos que
usam esse store precisam configurar o mesmo teto e os mesmos tempos de lease.
A contagem e a claim são feitas na mesma transação SQLite; o JSON continua sendo
um store de escritor único. Com uma vaga ocupada, o candidato aguarda outro
tick. Claims órfãs ocupam vagas até `recover()`; `start()` já chama a
recuperação. Nesse modo, cancelar uma tarefa em execução retorna
`SCHEDULE_RUNNING` e mantém a vaga ocupada até o handler terminar. Os handlers
precisam cooperar com o cancelamento; uma lease recuperada após falha não
garante execução exatamente uma vez.

`priority` é um inteiro de -1000 a 1000, padrão 0, persistido na tarefa. Entre
candidatos vencidos, valores maiores vêm primeiro; o empate usa o vencimento
mais antigo e depois a ordem de inserção. A ordem se aplica à seleção do tick,
sem interromper handlers ativos. Prioridades altas contínuas podem atrasar
tarefas baixas. `add`, `addCron`, `edit` e as opções das funções de script
aceitam o campo.

A política de retry aceita `maxAttempts` (1–100, padrão 5), `retryDelayMs`
(1–604800000, padrão 30000), `retryBackoff` (1–10, padrão 1) e `retryJitter`
(0–1, padrão 0). Um jitter de 0.25 varia o atraso calculado entre 75% e 125%, e
o resultado permanece entre 1 ms e sete dias. `random` nas opções do scheduler
permite uma fonte determinística de números entre 0 e 1 em testes. As funções
`schedule`, `scheduleEvery` e `scheduleCron` aceitam a mesma política.

Guards, falhas parciais de moderação e comandos que já produziram efeitos de
moderação terminam sem retry. O histórico registra sucesso, retry e falha com
códigos estáveis; `history`, `failed` e `retry` permitem inspecionar e
reexecutar manualmente as falhas operacionais elegíveis. O limite padrão é de
1000 registros.

## Encerramento e recuperação

`start(intervalMs?)` executa um ciclo inicial e agenda um único timer para o
próximo vencimento conhecido, limitado por `pollMs` (1–3600000 ms, padrão
30000 ms) ou pelo `intervalMs` informado em `start`. Mutações locais (`add`,
`addCron`, `retry`, `edit`, `pause`, `resume`, `cancel` e conclusão de tarefa)
rearmam o timer sem varredura fixa de 1 s; `timers` (`setTimeout`/`clearTimeout`)
aceita relógios determinísticos como `FakeTimers`, e o bot injeta os próprios
`timers` no scheduler padrão.

O heartbeat renova a claim enquanto o handler executa. `stop()` limpa o timer
pendente, cancela os sinais dos handlers ativos e interrompe novas claims;
`drain()` aguarda os ciclos, os handlers e a finalização persistida. Os handlers
precisam respeitar o cancelamento cooperativo. O ciclo de vida do bot coordena
essas operações durante `destroy()`.

Uma claim expirada pode ser recuperada por outra instância. Isso não garante a
execução exatamente uma vez após uma queda entre a chamada remota e a confirmação
local: comandos com efeitos externos precisam ser idempotentes. Falhas automáticas
de store chegam a `onError` e aos eventos do scheduler; elas não são descartadas.

Veja também [armazenamento](STORAGE.md), [observabilidade](OBSERVABILITY.md) e
[referência de funções](functions/FUNCTIONS.md).
