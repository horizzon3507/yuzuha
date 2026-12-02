# Loops e operações de dados

Recursos acrescentados na 0.1.7. Todos rodam no mesmo runtime, contexto e
orçamento do comando e não executam JavaScript contido nos dados.

## While e controle de loops

`$while[condição;corpo;...]` reavalia a condição antes de cada iteração, até
1000 iterações, além dos limites de chamadas, saída, profundidade e prazo.
`$loopIndex` começa em zero e já está disponível na condição.

```text
$let[n;0]
$while[$ne[$get[n];4];
  $let[n;$math[$get[n];+;1]];
  $if[$eq[$get[n];2];$continue];
  $reply[Passo $get[n]]
]
```

O comando responde nos passos 1, 3 e 4. `$break` encerra o loop mais próximo;
`$continue` pula para a próxima iteração. Ambos funcionam em `$repeat` e
`$forEach` e atravessam `$try`. Callbacks de arrays e condições de while não
aceitam esses sinais: chamadas ali são recusadas. O estado do loop externo é
restaurado mesmo em erro, cancelamento ou moderação parcial.

O retorno concatena os argumentos do corpo que terminaram normalmente; um
argumento interrompido não devolve texto parcial. Efeitos já concluídos, como
respostas enviadas, continuam aplicados.

## Comparadores de arrays

`$arraySortWith[array;comparador]` avalia a expressão com `$sortLeft` e
`$sortRight`. O resultado deve ser um número finito: negativo coloca o item da
esquerda antes, zero preserva a ordem e positivo coloca o da direita antes.

```text
$reply[$jsonEncode[$arraySortWith[$array[3;1;2];$math[$sortLeft;-;$sortRight]]]]
```

Resposta: `[1,2,3]`. A ordenação é estável, não altera o array original e
aceita até 1000 itens e 10000 comparações. O orçamento de chamadas do runtime
também se aplica: comparadores complexos podem esgotá-lo antes desse teto.
Comparadores aninhados restauram os operandos. Guards e falhas parciais
atravessam `$try`.

## Regex com limites

- `$regexTest[texto;padrão;flags?;timeoutMs?]` retorna booleano.
- `$regexMatch[texto;padrão;flags?;timeoutMs?]` retorna correspondências com
  `value`, `index`, `captures` e `groups`. Capturas ausentes são null.
- `$regexReplace[texto;padrão;substituição;flags?;timeoutMs?]` retorna texto.

```text
$reply[$regexReplace[Yuzuha 17;Yuzuha (.+);Versão $1;;2000]]
```

Resposta: `Versão 17`. A substituição aceita referências de captura do RegExp
do JavaScript, incluindo `$1`, `$<nome>`, `$&` e `$$`. Esses dados não viram
funções Yuzuha. Escape os delimitadores do script presentes no padrão: `\[` e
`\]` representam os colchetes de uma classe regex.

Flags: `g`, `i`, `m`, `s` e `u`, sem repetição. Sem `g`, match e replace usam
só a primeira correspondência. Índices são offsets UTF-16; correspondências
vazias com `u` avançam por ponto de código.

Cada operação roda em um worker, com até quatro simultâneos. O prazo padrão é
500 ms, incluindo inicialização, configurável entre 10 e 2000 ms. O worker
encerra ao terminar, cancelar ou exceder o prazo. Backtracking pesado não
prende a thread do bot; o worker não executa JavaScript fornecido pelo script.

Limites: texto de 100000 caracteres, padrão de 512, substituição de 1000,
1000 correspondências e saída de 100000 caracteres. O runtime pode impor
limites menores. `$try` não captura prazo, cancelamento nem excesso de saída.
Padrões e flags inválidos são erros operacionais tratáveis.

## Decimais exatos

`$decimal[a;operador;b;casas?]` aceita `+`, `-`, `*`, `/` e `%`. Os valores
são strings decimais com ponto e sem expoente, com até 1000 dígitos. O cálculo
usa BigInt, sujeito a esse orçamento, sem converter operandos para Number.

```text
$reply[$decimal[0.1;+;0.2]]
$reply[$decimal[9007199254740993;+;1]]
$reply[$decimal[2;/;3;2]]
```

Respostas: `0.3`, `9007199254740994` e `0.67`. A divisão usa 18 casas por
padrão; quando você informa casas, o resultado é arredondado e empates se
afastam de zero. Zeros finais e zero negativo são normalizados. O resultado
respeita o limite de 1000 dígitos; divisão por zero é recusada.

`$decimalCompare[a;b]` retorna -1, 0 ou 1. `$decimalRound[valor;casas]`
arredonda com a mesma regra. JS/TS exporta `decimal`, `decimalCompare` e
`decimalRound` de `yuzuha`, com contratos equivalentes.

## Recursos do servidor

`$guildFeatures` copia o array de features do servidor atual. `$leaveGuild`
pede a saída do bot, somente quando o autor é dono do servidor. Os
equivalentes JS/TS são `ctx.guildFeatures()` e `ctx.leaveGuild()`.

Ambos recusam DMs e um bot dono não pode sair. Recursos customizados podem
omitir as capacidades novas sem quebrar contratos anteriores; os auxiliares
retornam `NATIVE_UNAVAILABLE` quando a capacidade não é fornecida. Falhas de
rede são propagadas sem repetição automática.
