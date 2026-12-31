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

A [matriz HTTP](HTTP-MATRIX.md) classifica 492 operações. O cliente de bot aceita 183.

| Acesso | Quantidade | Credencial |
|---|---:|---|
| Rotas com `botToken` | 160 | Token do bot |
| `get_gateway_bot` | 1 | Token do bot |
| Consultas públicas | 11 | Sem token do bot |
| Webhooks com token no caminho | 11 | Só o token do webhook |
| Fora do cliente de bot | 309 | Inclui sessões pessoais, OAuth e integrações específicas |

Não registre URLs de webhooks com token, nem entregue o cliente REST ou um
dispatch bruto a um script. `onGatewayDispatch` escuta o WebSocket do SDK
quando disponível. Não há replay de eventos anteriores à assinatura.
O tipo `DispatchName` inclui os nomes documentados, mesmo quando a instância
ou a credencial do bot não recebe o evento. Para scripts use
[`bot.scriptEvent`](EVENTS.md), que projeta campos permitidos.

## Cliente HTTP completo e validação

Use `yuzuha/api/full` em código nativo confiável. Os 492 contratos incluem tipos,
validação e envio via Fetch. Configure a URL versionada de uma instância confiável.
A descoberta em `/.well-known/fluxer` usa a raiz da origem.

```ts
import { FluxerHTTP, validateRequest } from 'yuzuha/api/full';

const http = new FluxerHTTP({ baseURL: 'https://example.invalid/api/v1' });
const input = validateRequest('list_messages', {
  path: { channel_id: '123' }, query: { limit: '10' },
});

function readMessages(token: string) {
  return http.request('list_messages', { ...input, auth: { scheme: 'botToken', token } });
}
```

Cada chamada exige uma [credencial](https://docs.fluxer.com/authentication/)
compatível com a rota quando declarada. Use `botToken` para bots. Reserve `sessionToken`
para clientes de usuário e `oauth2Token` para acessos delegados com os escopos
necessários. Sem esquema declarado, o cliente omite Authorization, exceto em
`get_gateway_bot`. Isso não garante acesso público. URLs assinadas, certificados,
provas adicionais e assinaturas de serviços continuam sob responsabilidade da
integração. Use `fetch` próprio para esses requisitos e para limites de requisições.

O cliente usa JSON, campos multipart em [OAuth](https://docs.fluxer.com/http-api/oauth2/)
e `payload_json` com `files` em uploads. Downloads retornam `Uint8Array`. Redirecionamentos
302 documentados retornam `{ location }` sem seguir o destino. Nunca registre esses valores.
`FluxerHTTPError` informa operação, status (0 em falhas de rede) e `retryAfter`.
Não há repetição automática. Passe `signal` para cancelar.

`validateRequest` copia e valida somente os dados de rota, consulta, cabeçalho e corpo.
Aceita dados JSON simples, até 64 níveis e 250 mil valores. `validateResponse` recebe
operação, resultado e status opcional. Ambos lançam `FluxerValidationError` sem incluir
os valores. A validação verifica tipos, campos obrigatórios, alternativas, padrões e
limites declarados. Ela não prevê regras da instância nem simula permissões.

O padrão de `FluxerHTTP` é `validation: 'strict'`. Use `'request'` para validar só a
entrada quando a resposta da instância divergir. No cliente do bot, ative com
`new FluxerAPI(bot.client, { validation: 'strict' })` ou use `'request'`. O padrão
`'basic'` preserva as verificações anteriores e evita carregar os esquemas.
O REST do SDK já decodifica a resposta, então a validação aceita qualquer variante
de sucesso declarada para aquela operação.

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

### Funções sobre a API

- `$channelInvites[123]` exige `ManageChannels` do autor e do bot. Sem argumento,
  usa o canal atual. Criar exige `CreateInstantInvite`. Excluir confere o servidor
  e exige `ManageChannels` no canal ou `ManageGuild` quando o convite não tem canal.
- `$guildWebhooks` exige `ManageWebhooks` dos dois no servidor. Assim como
  `$webhooks` e `$createWebhook`, omite o token. Se um comando precisa do token,
  mantenha o segredo no adaptador nativo e use os métodos autorizados do contexto.
- `$webhookProfile[123]` consulta o perfil de entrega com a credencial obtida
  pelo bot. O perfil precisa corresponder ao servidor e canal autorizados.
  `$webhookCallback[123;slack;$object[text;Olá]]` aceita também `github`, `instatus`
  e `libredesk`. Só donos configurados no bot podem enviar. Autor e bot precisam
  de `ManageWebhooks`, `ViewChannel` e `SendMessages`. Use dados de origem confiável.
  A função não recebe token, não escolhe URL e não aceita um canal diferente.
  Os parâmetros opcionais de evento e entrega correspondem aos cabeçalhos
  `x-github-event` e `x-github-delivery` em `header` no cliente HTTP.
  O adaptador também aceita o retorno textual `ok` do Slack. Veja o
  [contrato de webhooks](https://docs.fluxer.com/http-api/webhooks/).
- `$entranceSound[123]` exige autor e bot conectados ao mesmo canal, com
  `ViewChannel`, `Speak` e `UseSoundboard`. O som e o benefício precisam estar ativos.
- `$publicApplication[123]` retorna dados públicos selecionados.
  `$usernameTagAvailable[nome;0012]` exige um dono configurado no bot.
- `$operatorPassRelease`, `$operatorPassState[BR]`, `$operatorPassWall[25;0]`
  e `$premiumPrices[BR]` consultam dados públicos. O mural aplica paginação
  local. Preços usam unidades menores da moeda, como centavos.
- `$reportFlow[message;in_app;pt-BR]` consulta telas e opções sem enviar uma denúncia.
- `$sharedPrivateChannelIDs` lista apenas IDs de conversas em comum com o autor.
  Use em uma conversa individual com o bot. `$pinPrivateChannel[true]` fixa a conversa
  atual e `false` desafixa. Essas duas funções exigem um dono configurado no bot
  que participe da [conversa privada](https://docs.fluxer.com/http-api/users/private-channels/).
- **`$deleteMyChannelMessages` pede a exclusão de todas as mensagens do bot no canal
  atual e nas threads dele.** Exige dono do bot, `ManageMessages` e `SendMessages`
  dos dois atores. Não envia senha nem código de verificação. Para limitar a
  limpeza às últimas 100 mensagens, use `$bulkDeleteMyMessages[100]`.
- `$botNickname[Ajuda]` exige `ManageNicknames` do autor e `ChangeNickname` do bot.
  `$botRole[123;true]` adiciona o cargo e `false` remove. Ambos precisam de
  `ManageRoles`. O autor precisa estar acima do bot ou ser dono do servidor.
  O cargo deve estar abaixo dos dois e não pode ser gerenciado.
- **`$replaceSelfAssignableRoles[seções]` substitui todas as seções. Uma lista vazia remove todas.**
  Apenas o dono do servidor pode chamar. O bot precisa de `ManageGuild` e `ManageRoles`.
  Passe uma lista de até dez objetos com `roles` (1 a 25 objetos com `id` e
  `description` opcional), `id`, `content`, `maxRoles` e `requiredRoleIDs` opcionais.
  A validação confere o lote antes da chamada. Só aceita cargos sem permissões
  de servidor. Revise também as permissões específicas dos canais.

Das 183 operações do cliente de bot, 173 têm uma função relacionada na matriz. As outras
10 só têm acesso nativo neste inventário. Uma função pode usar cache ou cobrir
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
