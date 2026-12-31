# API do Fluxer

Para comandos, use `ctx.resources`. O contexto confere o servidor e as permissões
do autor e do bot nas operações protegidas. Em código nativo confiável, use
`yuzuha/api` para chamar uma rota tipada com o cliente do bot.

```ts
import { Yuzuha } from 'yuzuha';
import { FluxerAPI, onGatewayDispatch } from 'yuzuha/api';

const bot = new Yuzuha();
const api = new FluxerAPI(bot.client);

async function history(channelID: string, signal: AbortSignal) {
  return api.request('list_messages', {
    path: { channel_id: channelID },
    query: { limit: '25' },
    signal,
  });
}

const stop = onGatewayDispatch(bot.client, 'MESSAGE_POLL_VOTE_ADD', (data, shardID) => {
  // Valide data antes de ler campos. O payload bruto pode conter dados privados.
});
stop();
```

O exemplo não conecta o bot. Para chamar uma rota autenticada, use um cliente
já conectado. A instância, os limites de requisições e os erros vêm do REST do
SDK. Passe snowflakes como texto para evitar perda de precisão. Use `reason`
para o motivo de auditoria e `files` nas rotas multipart. Os tipos refletem a
[OpenAPI](https://fluxer.com/api/v1/openapi.json). Em JavaScript, o adaptador
confere a rota, os segmentos e a presença de parâmetros obrigatórios.
O servidor valida o conteúdo, os limites da instância e as permissões efetivas.

A [matriz HTTP](HTTP-MATRIX.md) classifica 492 operações. O cliente aceita 183.

| Acesso | Quantidade | Credencial |
|---|---:|---|
| Rotas com `botToken` | 160 | Token do bot |
| `get_gateway_bot` | 1 | Token do bot |
| Consultas públicas | 11 | Sem token do bot |
| Webhooks com token no caminho | 11 | Só o token do webhook |
| Fora do cliente | 309 | Inclui sessão pessoal, OAuth e administração |

Não registre URLs de webhooks com token, nem entregue o cliente REST ou um
dispatch bruto a um script. `onGatewayDispatch` escuta o WebSocket do SDK
quando disponível. Não há replay de eventos anteriores à assinatura.
O tipo `DispatchName` inclui os nomes documentados, mesmo quando a instância
ou a credencial do bot não recebe o evento. Para scripts use
[`bot.scriptEvent`](EVENTS.md), que projeta campos permitidos.

## Operações com autorização

- `ctx.resources.stages` consulta e administra [palcos](https://docs.fluxer.com/http-api/stage-instances/).
  Use `$voiceJoin[123;audience]` para entrar na audiência e `$stageRequest[123;true]` para pedir a palavra.
  `$stages` lista palcos visíveis em cache.
- `ctx.resources.polls` cria, consulta e encerra [enquetes](https://docs.fluxer.com/http-api/polls/).
  `$createPoll[Hoje?;$array[Sim;Não];24]` retorna o ID da mensagem.
  `$pollInfo[123]` retorna vazio se a mensagem não tiver enquete.
  `$pollVoters[123;1;25]` exige votos públicos e resultados sempre visíveis.
  Votar exige sessão de usuário e fica fora do cliente.
- `ctx.resources.soundboard` administra [sons](https://docs.fluxer.com/http-api/soundboard/).
  `$soundboard[true]` lista sons padrão e `$soundSend[123;456]` toca um som no canal conectado.
  Usar um som de outro servidor exige também `UseExternalSounds`.

Os três recursos acima são opcionais em adaptadores personalizados.

- `ctx.resources.channels.changeForumTag` cria, edita e apaga tags em fóruns
  e canais de mídia. `$createForumTag[123;Artes;true]`, `$editForumTag[123;456;Música]`
  e `$deleteForumTag[123;456]` exigem `ManageChannels` e retornam a lista atualizada.
- `$roleMemberCounts` exige `ManageRoles` dos dois atores e exclui `@everyone`.
  O Fluxer informa que a contagem pode ter até 30 segundos de atraso.
- `$soundSource[123;456]` consulta o perfil público do servidor de origem se ele
  estiver disponível na descoberta.

Das 183 operações nativas, 150 têm uma função relacionada na matriz. As outras
33 só têm acesso nativo neste inventário. Uma função pode usar cache ou cobrir
apenas parte dos argumentos. Por exemplo, `$voiceState` consulta o Gateway.

A [referência](functions/FUNCTIONS.md) lista argumentos e retornos.

## Reproduzir a matriz

Salve a especificação em um arquivo local. A geração e a verificação usam esse
arquivo sem acessar a rede. Confira o SHA-256 na matriz antes de comparar revisões.

```sh
npm run api:generate -- artifacts/parity/openapi.json --check
node scripts/sdk-contracts.mjs
node scripts/parity-matrix.mjs --check --release
```

Para atualizar os contratos, omita `--check` na primeira linha. Revise as
mudanças de credencial, tipos e rotas antes de aceitar a nova matriz.
