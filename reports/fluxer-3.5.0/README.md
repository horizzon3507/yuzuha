# Paridade local do Yuzuha com Fluxer.js 3.5.0

Base `10a29ee`. Última mudança de execução em `6aeb56f`. As verificações usam a
versão local 0.9.1, sem publicar pacote, abrir PR ou conectar um bot.

## Escopo e lacunas

- Os dez pacotes do SDK têm 882 exports nos 17 pontos de entrada ESM.
  A [comparação das declarações](signatures.json) encontrou 26 exports novos,
  40 declarações alteradas e nenhuma remoção. Incluindo membros e eventos, a
  [matriz do SDK](../../docs/PARITY-MATRIX.md) passou de 1.874 para 1.945 IDs.
  São 461 mapeamentos diretos, 540 equivalências e 944 exclusões.
  A matriz classifica IDs. Ela não mede a cobertura de todos os parâmetros.
- A [matriz HTTP](../../docs/HTTP-MATRIX.md) identifica as 492 operações da
  [OpenAPI](https://fluxer.com/api/v1/openapi.json). As 183 rotas nativas
  incluem 160 com `botToken`, uma de Gateway, 11 públicas e 11 de webhook.
  Há 150 associações com scripts e 33 rotas só nativas. As outras 309 operações
  estão fora do cliente. A ausência de esquema de autenticação não basta
  para classificar uma operação como pública.
- O [guia da API](../../docs/FLUXER-API.md) descreve as permissões.
  Há 495 funções canônicas e 92 eventos de script, incluindo dez eventos
  filtrados do [Gateway](https://docs.fluxer.com/gateway/events/) que não
  aparecem em ClientEvents. Código JS/TS confiável também pode observar
  o dispatch bruto. Não há garantia de entrega de eventos restritos a sessões.
- O teste local usa o REST do SDK e um servidor HTTP em loopback. Confere
  método, caminho e credenciais de cada operação, além de um envio multipart.
  Ele não comprova que o serviço aceite cada combinação de parâmetros, que o
  bot tenha as permissões necessárias ou que outra instância use o mesmo contrato.

## Desempenho

**1,091× no conjunto principal.** Meta de 100× não atingida.
Node 26.15.0, Linux x64, Ryzen 5 5625U, GC explícito e transporte simulado.
Cada execução fez 200 operações de aquecimento e nove amostras de 3.000
operações por cenário. Foram três séries de três pares em processos separados.
Alternamos a ordem das versões dentro de cada série. Usamos a mediana das nove
medianas por versão e a média geométrica das razões de vazão.
O p95 é a mediana dos p95 de cada execução, em ms por lote. Com nove
amostras, corresponde ao maior tempo observado em cada execução.
Os arquivos brutos incluem heap, RSS e as medições de memória ao longo do uso.

| Cenário | Base em ops/s | Local em ops/s | p95 base em ms | p95 local em ms | Razão |
|---|---:|---:|---:|---:|---:|
| `dispatch/native` | 127.427 | 138.163 | 35,55 | 35,07 | 1,084× |
| `dispatch/native-concurrent` | 118.898 | 118.723 | 32,47 | 32,12 | 0,999× |
| `dispatch/functions` | 90.718 | 97.725 | 56,63 | 57,57 | 1,077× |
| `dispatch/functions-concurrent` | 82.338 | 92.112 | 57,00 | 47,82 | 1,119× |
| `runtime/compile` | 440.107 | 513.578 | 13,19 | 8,74 | 1,167× |
| `runtime/evaluate` | 38.294 | 43.544 | 120,11 | 103,22 | 1,137× |
| `store/transaction-concurrent` | 64.926 | 68.506 | 65,78 | 62,83 | 1,055× |
| `dispatch/large-catalog` | 139.625 | 155.016 | 30,49 | 27,15 | 1,110× |
| `runtime/large-payload` | 452.540 | 486.872 | 11,13 | 11,07 | 1,076× |

As três séries deram [1,036×](paired.json), [1,106×](paired-2.json), [1,175×](paired-3.json).
O despacho nativo concorrente variou de 0,927× a 1,197× entre séries.
O conjunto agregado ficou próximo de 1× nesse cenário. Ruído de máquina,
JIT e coleta de lixo limitam conclusões sobre diferenças pequenas.

### Casos específicos

Tempos em ms. `query` mede a página de 25 entradas no fim de um único escopo.
A primeira leitura monta o índice e as seguintes o reutilizam. Trocar de escopo
ou alterar o conjunto de nomes pode exigir reconstrução. O cache de membros
tem 10 mil entradas. `fork` mede 300 cópias de um catálogo com mil funções.
Os casos de registro e remoção fazem 100 e 25 cópias com mutação por amostra.
Os testes de conjuntos usam objetos distintos, 3 mil em `arrayUnique` e dois
grupos de 500 nas demais operações. Esses casos ficam fora da média principal.

| Cenário | Base | Local | Razão |
|---|---:|---:|---:|
| `query/10000 (primeira)` | 24,1059 | 7,2611 | 3,320× |
| `query/10000 (aquecida)` | 21,6904 | 0,0509 | 425,9× |
| `query/100000 (primeira)` | 257,6537 | 71,6954 | 3,594× |
| `query/100000 (aquecida)` | 226,5930 | 0,0532 | 4.263,3× |
| `member/evict` | 0,1443 | 0,0074 | 19,4× |
| `member/invalidate` | 3,7564 | 0,0037 | 1.014,7× |
| `arrayUnique` | 321,7865 | 3,7534 | 85,7× |
| `arrayUnion` | 33,7035 | 1,0266 | 32,8× |
| `arrayIntersection` | 16,7174 | 1,2936 | 12,9× |
| `arrayDifference` | 26,2645 | 1,2111 | 21,7× |
| `fork` | 169,4974 | 0,1051 | 1.613,2× |
| `fork/register` | 118,5870 | 6,9951 | 17,0× |
| `fork/remove` | 70,2714 | 2,9330 | 24,0× |

Amostras de [índices antes](indexes-base.json) e [depois](indexes-current.json),
[conjuntos antes](sets-base.json) e [depois](sets-current.json),
[registro antes](registry-base.json) e [depois](registry-current.json).
A suíte adicional de despacho, catálogo e store está em [base](extra-base.json)
e [local](extra-current.json). Ela teve razões entre 0,94× e 1,10×.

## Tamanho e decisões

| Medida | Base | Local |
|---|---:|---:|
| Arquivos em `src/` | 272 | 281 |
| Linhas brutas | 33.879 | 35.549 |
| Linhas não vazias, incluindo workers | 31.846 | 33.465 |
| Pacote comprimido em bytes | 3.013.783 | 3.181.606 |
| Pacote descompactado em bytes | 10.596.802 | 11.691.860 |

A meta era 15.923 linhas não vazias. O código cresceu 5,08% e o pacote
comprimido cresceu 5,57%. O total de `src/` inclui 752 linhas geradas de
contratos e rotas. Somando as 124 linhas não vazias do novo gerador HTTP,
são 33.589. O mapeamento de operações fica em `scripts/http-functions.json`.
O código manteve as fachadas públicas e a separação entre credenciais nativas,
adaptação e autorização. A unificação das escritas do SQLite removeu 110
linhas líquidas em `sqlite-schema.ts`. Reduzir pela metade exigiria um
redesenho maior dos contratos, serviços e adaptadores.

## Regressões exercitadas

- A remoção de anexos verifica servidor e identidade da mensagem antes de
  apagar. A consulta de canal deixou de se repetir em operações protegidas.
- A migração de voz preserva mute/deaf. Eventos incompletos e saídas de uma
  sessão anterior deixam intacta a conexão atual. O driver remove listeners.
- O encerramento durante a preparação impede iniciar a conexão. Uma segunda
  chamada sem token preserva o rastreador já ativo.
- Índices de variáveis respeitam TTL, cursores e rollback. Uma busca de
  membro em andamento não repovoa o cache após invalidação.
- O histórico SQLite preserva a maior sobreposição com registros repetidos.
  O cálculo usa tempo linear. Escritas e assinaturas usam os mesmos campos.
- O relógio controlado distingue espera HTTP de execução ativa, mantendo
  o limite mesmo dentro de `$try`. As comparações de texto foram conferidas
  em 83.521 combinações. A [comparação com a base](differential.json)
  verificou 5.005 programas, incluindo 1.474 erros iguais e nenhum envio.
  As amostras não esgotam as entradas possíveis.

## Validação local

- `npm run check` passou em 1.190 testes, com zero falhas e nenhum teste
  ignorado. A verificação do editor, arquitetura, documentação e paridade
  também passou. O CLI validou os seis comandos dos exemplos sem login.
- Em checkouts limpos de `1c2d053`, `npm ci` e `npm run smoke:package`
  passaram nos Node 22.22.3, 24.24.0 e 26.15.0. Os commits posteriores
  adicionaram testes e documentação. O código da biblioteca permaneceu igual.
  Os Node 22 e 24 também executaram 81 testes cada, incluindo HTTP em
  loopback, autorização, voz, SQLite, eventos e encerramento.
- A versão com a matriz inglesa (`314657a`) passou em `npm pack --dry-run
  --json --ignore-scripts` após o build. O pacote contém o cliente, as
  declarações e ambas as matrizes. O site gerou 1.130 páginas. Os links
  locais de API, matriz HTTP, paridade e eventos foram conferidos nos dois idiomas.
- Não houve login no Fluxer, envio real, publicação nem atualização da versão.
  Permissões em instâncias reais, recuperação de voz pela rede, latência de
  serviço e todas as combinações de valores opcionais permanecem sem validação.

## Reprodução

Use dois checkouts com as dependências instaladas por `npm ci` e
`npm run build`. Na raiz atual, substitua `../base` pelo caminho da base.
Execute a comparação pareada três vezes, sem outras suítes em paralelo.

```sh
node benchmarks/paired.mjs ../base
node --expose-gc benchmarks/performance.mjs --package-root ../base --json
node --expose-gc benchmarks/performance.mjs --json
for suite in indexes sets registry; do
  node --expose-gc "benchmarks/$suite.mjs" ../base
  node --expose-gc "benchmarks/$suite.mjs"
done
node scripts/compare-runtime.mjs ../base
node scripts/sdk-contracts.mjs ../base
npm run check
node scripts/parity-matrix.mjs --check --release
npm run smoke:package
npm pack --dry-run --ignore-scripts --json
git ls-files src | xargs cat | grep -c '[^[:space:]]'
```
