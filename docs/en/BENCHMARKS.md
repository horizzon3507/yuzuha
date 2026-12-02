# Benchmarks locais

O runner usa `MockTransport`, `MemoryStore` e funções determinísticas, sem
token, rede ou ações reais. Ele mede nove cenários com a configuração padrão:

- Dispatch nativo e function mode, sequenciais e com concorrência configurável.
- Compilação de um script fixo e avaliação de um programa já compilado.
- Transações concorrentes com duas chaves, verificando que não há incrementos perdidos.
- Dispatch com 1000 comandos e avaliação de um payload de 4096 caracteres.

Após as medições, ele executa cinco rodadas adicionais de 1000 despachos e
registra heap/RSS entre rodadas, com GC explícito quando disponível. Os
comandos não enviam mensagens nem acumulam respostas no mock.

## Executar

```sh
npm run bench
npm run bench -- --iterations 1000 --samples 7 --concurrency 16 --json
```

Para salvar JSON sem os avisos do npm:

```sh
npm run build
node --expose-gc benchmarks/run.mjs --iterations 1000 --samples 7 --concurrency 16 --json > resultado.json
```

O pacote npm também contém `benchmarks/run.mjs`, utilizável com os arquivos de
`dist` instalados. O runner valida os resultados durante a medição.

## Ler os resultados

Cada cenário aquece até 200 operações antes de medir. O relatório registra
amostras, mediana, p95 do tempo total de cada amostra, operações por segundo e
variação de heap/RSS, além de Node, versão do pacote, CPU, plataforma e
parâmetros. Com `--expose-gc`, há GC explícito antes e depois da série, fora
dos tempos medidos.

Concorrência significa tarefas simultâneas no event loop, não paralelismo de
CPU. Dispatch inclui contexto, roteamento e deduplicação. Os comandos usados
não enviam respostas, e os dados não se acumulam no mock de mensagens.

O p95 é das amostras, não de latências individuais. A variação de memória pode
ser negativa e inclui efeitos de caches, GC e do processo; não comprova
ausência de vazamentos. Os cenários executam trabalhos diferentes e não
representam uma comparação direta de custo entre comandos equivalentes.

## Comparar uma referência salva

```sh
node --expose-gc benchmarks/run.mjs --json > baseline.json
node --expose-gc benchmarks/run.mjs --baseline baseline.json --json > atual.json
node --expose-gc benchmarks/run.mjs --baseline baseline.json --max-regression 20
```

O comparador exige CPU, plataforma, arquitetura, versão exata do Node, modo de
GC e parâmetros iguais. Mantenha a mesma carga de fundo ao comparar versões.
Cenários novos aparecem como `new`; os comuns mostram variação percentual de
throughput e diferença de heap. `--max-regression 20` termina com código 1 se
algum cenário comparável perder mais de 20% de operações por segundo. Sem esse
argumento, a comparação é informativa. O p95 continua sendo de amostras.

Relatórios da 0.1.2 podem servir de referência para os sete cenários comuns.
Parâmetros novos ausentes nesses relatórios não impedem a comparação; as cargas
que não existiam aparecem como `new`, sem percentual ou limiar aplicado.

Os parâmetros adicionais são `--catalog-size` (1–10000), `--payload-size`
(1–99000 caracteres) e `--soak-rounds` (1–1000). Para observar uma série maior:

```sh
node --expose-gc benchmarks/run.mjs --iterations 1000 --soak-rounds 200 --json > memoria.json
```

Isso acrescenta 200000 despachos e 201 pontos de memória ao relatório.
Crescimento de heap não é diagnosticado automaticamente como vazamento: caches
limitados, JIT e GC também afetam a série. Repita as medições e conserve o JSON
original. Não há limiar de desempenho obrigatório no CI nem medição de latência
da API/gateway do Fluxer.

## Contagem de chamadas REST

`benchmarks/rest-calls.mjs` mede de forma determinística e offline quantas
operações de transporte e REST são disparadas nos fluxos principais:

```sh
npm run build
node benchmarks/rest-calls.mjs
node benchmarks/rest-calls.mjs --rounds 10 --json > rest-calls.json
```

O runner usa `MockTransport.calls` (com contadores separados para `reply` e
`send`) e `FluxerTransport` + `MemberCache` sobre um `Client` simulado sem rede:

| Cenário | Consultas de membro | Ações / respostas |
|---|---|---|
| Comando com 3 permissões de autor + 3 do bot e `requirePermission` | `2` (`author` e `bot` em paralelo no `MemberMemo`) | `1` `reply` |
| Comando `ban` com permissões declarativas e `ctx.mod.ban` | `3` (`author` e `bot` reaproveitados; `target` atualizado) | `1` `moderate`, `1` `reply` |
| 10 execuções seguidas com `memberCache` | `6` chamadas REST frias na 1ª execução; `0` nas 9 seguintes | `10` envios (`54` chamadas REST economizadas) |

## Throughput de stores

`benchmarks/store-throughput.mjs` mede de forma offline e reproduzível escritas pontuais
(`updateSingle`), leituras pontuais (`readVariable`, com fallback limpo para `store.read`
quando o backend não expõe `readVariable`) e consultas paginadas por prefixo (`queryPrefix`)
em `MemoryStore`, `JsonStore` e `SQLiteStore`:

```sh
npm run build
node benchmarks/store-throughput.mjs
node benchmarks/store-throughput.mjs --entries 10000 --iterations 100 --json > store-throughput.json
node benchmarks/store-throughput.mjs --entries 100000 --iterations 20
```

Opções suportadas:

- `--entries`: quantidade de variáveis pré-populada em lotes na guild `100` (`100` a `100000`; padrão `10000`).
- `--iterations`: número de operações medidas por cenário após até 5 aquecimentos (`1` a `10000`; padrão `100`).
- `--json`: emite relatório estruturado com `entries`, `iterations`, metadados de runtime (`node`, `version`),
  resumo por backend (`stores`) e resultados por cenário (`opsPerSec`, `totalMs`, `avgUsPerOp`, `fileBytes`).

Cada execução cria um diretório temporário próprio com `mkdtemp`, fecha os stores antes
de medir `fileBytes` (permitindo o checkpoint do WAL no SQLite) e remove todos os arquivos
temporários em `try/finally`. Os resultados refletem cargas sintéticas locais em disco e
memória e não medem latência de rede ou da API do Fluxer.

## Cooldowns e deduplicação após a 0.1.7

`benchmarks/rate-limits.mjs` compara o build atual com a implementação congelada
do commit `a227759f726420471ade044a3cf9600a6359a668`. O baseline acompanha o
runner; não depende de Git durante a execução. As amostras alternam a ordem
das implementações e verificam resultados equivalentes. Não há rede ou bot.

```sh
npm run build
node --expose-gc benchmarks/rate-limits.mjs --samples 15 --normal-iterations 90000 --json > resultado.json
```

O [relatório local](../../benchmarks/results/rate-limits-comparison.json) registra
Node, CPU, parâmetros, amostras e hashes do runner e das implementações.
Na medição de 28/10/2026, Node 26.11.1, as medianas foram:

| Cenário | Operações | Antes | Depois |
|---|---:|---:|---:|
| Deduplicação, mesmo tick | 90.000 | 83,919 ms | 90,966 ms |
| Novos cooldowns, mesmo tick | 90.000 | 65,651 ms | 68,182 ms |
| Cooldown ativo, mesmo tick | 90.000 | 5,040 ms | 4,217 ms |
| Deduplicação, 25.000 cooldowns ativos | 1.000 | 352,340 ms | 0,630 ms |
| Consulta de cooldown, 25.000 ativos | 1.000 | 332,808 ms | 0,159 ms |

Os dois últimos cenários avançam o relógio fictício em 1 segundo a cada
operação, forçando os pontos de limpeza da implementação anterior. Eles
demonstram o custo removido da manutenção: mensagens e consultas de cooldown
ativo deixam de varrer o mapa. Não representam throughput geral de despacho ou
latência do Fluxer. Os cenários do mesmo tick tiveram variações de +8,4%, +3,9%
e −16,3% no tempo medido; não comprovam melhora geral.

Entradas expiradas podem permanecer até uma nova tentativa de cooldown. O mapa
continua limitado a 100.000 entradas; ao atingir o teto, a inserção coleta
entradas vencidas antes de recusar uma chave nova.

## Parsing da 0.1.7

`benchmarks/parser.mjs` mede apenas parsing, sem transporte, evaluator ou dispatch.
A 0.1.7 procura o próximo delimitador após 16 caracteres de texto comum; trechos
curtos continuam no percurso por caracteres. O cenário denso protege esse caso.

Para medir o build atual:

```sh
npm run build
node benchmarks/parser.mjs > parser-atual.json
```

Para reproduzir a comparação com o parser anterior, use o mesmo runner para
ambas as implementações. O arquivo temporário fica junto ao parser para
preservar seus imports relativos e é removido ao encerrar o shell:

```sh
(
  set -eu
  baseline_file=src/scripting/parser-baseline.tmp.ts
  trap 'rm -f "$baseline_file"' EXIT
  git show 98c7f4233fa84889f1e9325b53795533d000363d:src/scripting/parser.ts > "$baseline_file"
  ./node_modules/.bin/tsx benchmarks/parser.mjs \
    --parser-module src/functions/runtime/parser.ts \
    --baseline-module "$baseline_file" > parser-comparacao.json
)
```

O runner compara ASTs e erros em 20.000 scripts determinísticos antes de medir.
Cada implementação recebe 2.000 parses de aquecimento antes de cada amostra;
são nove amostras de 20.000 parses, alternando a ordem das implementações.
O relatório conserva todas as amostras e SHA-256 dos dois módulos.

A [rodada preservada](../../benchmarks/results/v0.1.7/parser-comparison.json) usa
Node **26.11.1**, Linux x64 e AMD Ryzen 5 5625U. Tempos abaixo são medianas
em milissegundos por amostra completa:

| Cenário | Caracteres | Referência | 0.1.7 |
|---|---:|---:|---:|
| Texto puro | 8.000 | 1.063,084 | 231,883 |
| Texto interpolado | 820 | 141,410 | 58,194 |
| Expressão curta | 22 | 45,428 | 44,917 |
| Chamadas densas | 260 | 958,666 | 963,572 |

Os ganhos concentram-se nos trechos longos de texto. Os cenários curtos e
densos ficaram próximos nesta rodada, que não demonstra ganho nesses casos. São
microbenchmarks locais com TypeScript carregado pelo tsx, sujeitos a JIT, GC e
carga da máquina. Não medem latência de rede nem demonstram aceleração do
despacho completo. As rodadas exploratórias anteriores não tinham relatório raw
preservado e não são a fonte desta tabela.

## Cargas adicionais de performance da 0.1.6

```sh
npm run bench:performance
node --expose-gc benchmarks/performance.mjs --json > performance.json
node --expose-gc benchmarks/performance.mjs --baseline referencia.json --json
```

Essa suíte mede mensagens comuns, de bots e de comandos desconhecidos que
serão ignorados, dispatch com 4096 caracteres de entrada simples, entre aspas
ou com apóstrofo, registro de 1000 comandos e leitura de uma variável em um
estado com 2000 chaves. São os caminhos alterados na 0.1.6. Não usa token,
HTTP real nem áudio.

Para reproduzir uma referência com o mesmo runner e o build de outra versão:

```sh
node --expose-gc benchmarks/performance.mjs --package-root /caminho/versao-anterior --json > referencia.json
node --expose-gc benchmarks/performance.mjs --baseline referencia.json --json > atual.json
```

A pasta indicada deve conter o pacote confiável já compilado em `dist`. O
runner importa esse pacote nativo, como a aplicação faria; não é um avaliador
de scripts. Use o mesmo arquivo de runner nas duas versões. O padrão é 10000
operações e nove amostras; dispatch longo e leitura de estado usam um décimo
das iterações, e cada operação de registro instala um catálogo inteiro. Nesse
último cenário, `operationsPerSecond` conta comandos registrados, incluindo
construção, inspeção do catálogo e encerramento do bot. `unitsPerOperation` e
`iterations` registram essas diferenças; p95 continua sendo tempo por amostra.

As opções adicionais são `--state-keys` (1–10000), `--catalog-size`,
`--payload-size`, `--iterations` e `--samples`. Comparações exigem a versão exata
do Node, mesmo modo de GC, mesma suíte e mesmos parâmetros/unidades por cenário.
Relatórios antigos de outro Node precisam ser executados novamente.

## Resultados da 0.1.6 contra a 0.1.5

Medições locais de 22/10/2026, Node **26.11.1**, Linux x64, GC explícito e mesma
CPU. A referência foi compilada do commit `556e76d` (0.1.5), com o SDK 3.3.0.
A suíte principal usa 10000 operações/amostra, nove amostras, concorrência 16,
catálogo de 1000 comandos, payload de 4096 caracteres e 20 rodadas de memória.

| Cenário | 0.1.5 ops/s | 0.1.6 refinada, ops/s | Razão |
|---|---:|---:|---:|
| Dispatch nativo | 85058 | 257320 | 3,03× |
| Dispatch nativo concorrente | 86765 | 251574 | 2,90× |
| Dispatch de scripts | 69638 | 120503 | 1,73× |
| Dispatch de scripts concorrente | 67126 | 139221 | 2,07× |
| Compilação | 513687 | 585644 | 1,14× |
| Avaliação | 31327 | 42950 | 1,37× |
| Transação concorrente | 130871 | 122902 | 0,94× |
| Dispatch em catálogo grande | 90543 | 235365 | 2,60× |
| Payload de script maior | 643479 | 818820 | 1,27× |

As duas rodadas anteriores ao refinamento mediram **3,42–3,68×** no dispatch
nativo, **1,98–2,48×** em scripts e **1,45–1,54×** na avaliação. A tabela usa a
reexecução do build refinado; todos os relatórios permanecem disponíveis.
Transações variaram de **−7,2%** a **+4,9%**, ficando em **−6,1%** no build refinado:
não há evidência de aceleração geral de transações. O runner e as métricas são
os mesmos da referência; dispatch não envia respostas nem executa rede.

A suíte adicional usa o mesmo runner para os builds das duas versões. Seus
números foram coletados na primeira implementação da 0.1.6, antes do refinamento
de música e flags:

| Cenário | 0.1.5 ops/s | 0.1.6 inicial, ops/s | Razão |
|---|---:|---:|---:|
| Mensagem comum ignorada | 727224 | 4779755 | 6,57× |
| Comando desconhecido ignorado | 565066 | 2262446 | 4,00× |
| Mensagem de bot ignorada | 1007243 | 10268073 | 10,19× |
| Dispatch com entrada simples de 4096 caracteres | 567 | 106062 | 187,09× |
| Dispatch com 4096 caracteres entre aspas | 4946 | 20372 | 4,12× |
| Dispatch com 4096 caracteres e apóstrofo | 460 | 8289 | 18,01× |
| Registro de catálogo, comandos/s | 27768 | 224929 | 8,10× |
| Leitura de uma chave em estado de 2000 chaves | 348 | 257377 | 740,45× |

As razões maiores são específicas dessas cargas: tokenização de texto simples
sem aspas/escapes e leitura de um valor sem copiar o restante do estado. Não
representam aceleração de todo comando, persistência em disco ou transferência
de áudio. O ganho de leitura pontual é de memória/JSON já carregado; o SQLite
continua lendo e validando seu snapshot.

Relatórios brutos, incluindo todas as amostras, p95, heap/RSS e configurações:

- [Referência da suíte principal](../../benchmarks/results/v0.1.6/runtime-0.1.5.json).
- [Suíte principal, rodada 1](../../benchmarks/results/v0.1.6/runtime-0.1.6.json).
- [Suíte principal, rodada 2](../../benchmarks/results/v0.1.6/runtime-0.1.6-repeat.json).
- [Suíte principal, build refinado](../../benchmarks/results/v0.1.6/runtime-0.1.6-refined.json).
- [Referência das cargas adicionais](../../benchmarks/results/v0.1.6/performance-0.1.5.json).
- [Cargas adicionais da 0.1.6](../../benchmarks/results/v0.1.6/performance-0.1.6.json).

## Refinamento de música e flags

`npm run bench:refinement` exercita parsing de sete flags tipadas, dispatch com
essas flags, páginas de 25 faixas numa fila de 5000 e lotes de 32 buscas iguais
com signals independentes. O backend de busca é um fetch simulado, sem rede,
que devolve uma faixa após `setImmediate`. Cada chamada recebe sua própria cópia.

```sh
npm run build
node --expose-gc benchmarks/refinement.mjs --package-root /caminho/referencia --json > /tmp/refinement-baseline.json
node --expose-gc benchmarks/refinement.mjs --baseline /tmp/refinement-baseline.json --json > /tmp/refinement-current.json
```

Esta comparação usa a primeira implementação local da **0.1.6**, anterior ao
refinamento, como referência. O tarball original foi preservado localmente em
`artifacts/yuzuha-0.1.6-initial.tgz`; não é uma versão npm distinta. Ambos os lados
usam o mesmo runner, Node **26.11.1**, Ryzen 5 5625U, GC explícito e sete amostras.
Há 10000 operações por amostra em flags/dispatch, com 2000 de aquecimento, e
100 operações por amostra em música, com 100 de aquecimento. Os relatórios
registram SHA-256 dos módulos para distinguir os dois builds da mesma versão.

| Cenário | Primeira 0.1.6, ops/s | Refinada, rodada 1 | Refinada, rodada 2 | Com ponte de áudio | Razão |
|---|---:|---:|---:|---:|---:|
| Parsing de flags | 245078 | 361187 | 382458 | 362426 | 1,47–1,56× |
| Dispatch com flags | 65096 | 62084 | 90629 | 92253 | 0,95–1,42× |
| Página da fila | 82 | 18369 | 17767 | 18363 | 217–224× |
| Lote de buscas com signals | 553 | 3511 | 3368 | 3387 | 6,09–6,34× |

A referência pagina com `player.queue.slice(...)`, copiando a fila inteira;
`queuePage` copia só as 25 faixas solicitadas. O ganho depende da razão entre
tamanho da fila e da página e não acelera a transmissão de áudio. No lote de
buscas, a contagem caiu de **32 para 1 requisição simulada**, ou **96,875%
menos**, mantendo cancelamento e cópias por chamada. Isso mede custo de cliente
e deduplicação, não latência de um servidor Lavalink real.

O parsing isolado melhorou nas três rodadas. O dispatch com flags variou de
−4,6% a +41,7%; não há ganho estável demonstrado nesse cenário completo.
As rodadas piloto de aquecimento menor também variaram e ficaram nos artefatos
locais; os números da tabela usam o aquecimento e os hashes registrados acima.

- [Primeira implementação da 0.1.6](../../benchmarks/results/v0.1.6/refinement-initial.json).
- [Refinamento, rodada 1](../../benchmarks/results/v0.1.6/refinement-final.json).
- [Refinamento, rodada 2](../../benchmarks/results/v0.1.6/refinement-final-repeat.json).
- [Reexecução após a ponte de áudio](../../benchmarks/results/v0.1.6/refinement-audio.json).

A última rodada usa o build com `FluxerLavalinkBridge`, mantendo as mesmas cargas
offline e uma requisição por lote de buscas. A integração de áudio real é uma
verificação funcional separada, descrita em [MUSIC.md](MUSIC.md); esses números
não medem qualidade ou latência do áudio.

## Série da 0.1.4

A comparação local da 0.1.4 reexecuta a 0.1.3 a partir do tarball anterior,
com o mesmo runner e a mesma versão exata do Node, **26.11.1**. As séries
antigas em Node 26.8.2 permanecem históricas; trocar o runtime impede atribuir
sua variação à biblioteca.

`artifacts/benchmark-0.1.3-reference-0.1.4-long.json` contém a referência renovada;
`artifacts/benchmark-0.1.4-long.json` contém a versão atual e a comparação.
Ambas usam 10000 operações por amostra, sete amostras, concorrência 16,
1000 comandos, payload de 4096 caracteres e 20 rodadas de memória. Também foram
conservadas as séries padrão de 1000 operações, cujos resultados variaram mais.
Números e limitações estão em [VALIDATION.md](VALIDATION.md).
