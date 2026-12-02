# Valores do SDK no function mode

Os helpers de valor não buscam recursos nem alteram o client, por isso
funcionam em DMs e eventos sem mensagem e não exigem permissões de servidor.
Ao inspecionar um erro com `$sdkError`, vale a autorização da operação
original.

## URLs e instância

```text
$cdnURL[media]
$cdnURL[displayAvatar;123456789012345678]
$cdnURL[guildSplash;123456789012345678;hash]
$cdnURL[memberAvatar;123456789012345678;987654321098765432;hash;512;webp]
$inviteURL[MeuConvite]
$instanceValue[discoveryURL;https://fluxer.exemplo/api/v1]
```

`$cdnURL` usa `media` e `static_cdn` da instância; `cdn.mediaBase` substitui
somente `media`. `$inviteURL` usa `invite` da instância ou a base HTTP(S)
informada, sem credenciais, consulta ou fragmento. Para recurso ausente, passe
hash vazio: o resultado é `null`, exceto em `displayAvatar`, que usa o avatar
padrão. Escreva IDs longos como texto decimal. O tamanho solicitado passa pelo
ajuste automático do SDK para cada tipo de recurso. `$instanceValue[parse;...]`
e `$instanceValue[resolve;...]` devolvem dados e não fazem discovery de rede.

## Constantes e flags

```text
$sdkConstant[ChannelType;GuildText]
$sdkConstant[ErrorCodes;InvalidInvite]
$flags[permissions;has;Administrator;SendMessages]
$flags[bits;resolve;$jsonDecode[\["9007199254740993", "2"\]]]
```

`$sdkConstant` aceita apenas nomes da lista do SDK exposta pelo builtin e lê
somente chaves próprias. Constantes CDN hospedadas continuam distintas das
bases do contexto. Os bitfields aceitam nomes exatos, máscaras decimais e
listas de ambos. Em listas JSON, use strings para máscaras acima de
(2^{53}-1): números arredondados são rejeitados. Resultados numéricos de
máscaras sempre voltam como texto decimal, inclusive dentro de objetos.

## Coleções locais

Use um array de pares `[chave, valor]` na ordem de inserção, no máximo 1000
pares; chaves são textos ou inteiros seguros, sem duplicatas. Para operadores
como map, filter e sort, use os combinadores de array: nos callbacks,
`$loopValue` contém o par inteiro. Em coleções com capacidade,
`$sdkCollection[set;...]` retorna os novos pares em `entries` e o par removido
em `evicted` (ou `null`). A entrada não é alterada.

```text
$let[pares;$array[$array[a;1];$array[b;2]]]
$sdkCollection[set;$get[pares];c;$jsonDecode[3];2]
$jsonGet[$arrayFind[$get[pares];$arrayGet[$loopValue;0]==b];1]
```

## Erros

`$sdkError[info;operação]` executa a expressão uma vez e só serializa tipos
reconhecidos do SDK: tipo do erro, código conhecido e metadados REST permitidos
(status, método, possibilidade de retry e dados de rate limit). Sem erro,
`info` e `text` retornam `null`; `isFluxer` só é verdadeiro para um
`FluxerError` real. Mensagem, stack, URL, corpo e causa não são expostos.
Guards, limites, cancelamentos e falhas parciais são propagados.
