# Referência das funções

O function mode é opcional e é importado de `yuzuha/functions`.
Esta referência é gerada do registro executável e cobre **513 funções**. Execute `npm run docs:generate` para atualizá-la.

Aliases não contam como funções adicionais. Consulte o [guia da linguagem](LANGUAGE.md) para índices e semântica.

## cache

| Função | Descrição | Aliases |
|---|---|---|
| `$cacheStats` | Retorna estatísticas, limites e configuração de cascata do cache local; somente donos do bot. |  |
| `$cascadeCache[channel\|guild;id]` | Limpa dependências do ID no cache local sem apagar entidades no Fluxer; somente donos do bot. |  |
| `$evictCachedChannel[canal]` | Remove apenas o canal indicado do cache local e retorna se existia; somente donos do bot. |  |
| `$sweepCache[messages\|members\|users\|channels\|guilds;escopo?;idadeMs?]` | Limpa cache local e retorna quantidade removida; somente donos do bot. Escopo opcional: canal para messages ou servidor para members. Idade só para messages. |  |

## canvas

| Função | Descrição | Aliases |
|---|---|---|
| `$canvasAvatar[id;fonte;x;y;tamanho;opções?]` | Desenha uma imagem quadrada com recorte circular e borda opcional. |  |
| `$canvasBadges[id;itens;x;y;larguraMáxima;opções?]` | Compõe badges medidos e reserva espaço para o contador +N. |  |
| `$canvasCircle[id;x;y;raio;opções?]` | Desenha um círculo pelo centro e raio. |  |
| `$canvasCreate[id;largura;altura;opções?]` | Cria um canvas de composição privado à execução atual. |  |
| `$canvasDispose[id]` | Descarta o canvas da execução para liberar sua vaga e reutilizar o ID. |  |
| `$canvasFont[id;família;fonte;opções?]` | Registra uma fonte TTF/OTF na cena sem expor seus bytes às variáveis. |  |
| `$canvasImage[id;fonte;x;y;largura;altura;opções?]` | Desenha imagem local configurada, bytes ou URL permitida pelo serviço HTTP. |  |
| `$canvasLine[id;x1;y1;x2;y2;opções?]` | Desenha uma linha com largura e acabamento opcionais. |  |
| `$canvasProgress[id;x;y;largura;altura;valor;máximo;opções?]` | Desenha progresso limitado a zero e ao máximo informado. |  |
| `$canvasRect[id;x;y;largura;altura;opções?]` | Desenha um retângulo preenchido ou com borda. |  |
| `$canvasSend[id;opções?]` | Renderiza e envia uma imagem sem produzir uma resposta automática adicional. |  |
| `$canvasText[id;texto;x;y;opções?]` | Desenha texto com ajuste, quebra e overflow por grafemas. |  |

## channels

| Função | Descrição | Aliases |
|---|---|---|
| `$addRecipient[usuário]` | Altera destinatário somente no grupo DM atual; adicionar exige dono, remover terceiros também. Não altera o bot. |  |
| `$announcementFollowerStats[canal]` | Consulta estatísticas de seguidores de um canal de anúncios visível. |  |
| `$canSend[canal?;usuário?]` | Verifica ViewChannel e SendMessages efetivos do bot ou autor em canal do servidor atual. |  |
| `$channel[canal;propriedade?]` | Mostra um canal; com propriedade, mostra só ela. |  |
| `$channelPerms[canal;alvo;permitir?;negar?]` | Define permissões locais; listas separadas por vírgula. |  |
| `$channelPermsOf[canal;usuario]` | Permissões efetivas do usuário no canal. |  |
| `$channelPostData[canal;threads]` | Consulta dados de posts de fórum/mídia em canal visível; threads é array de até 100 IDs. |  |
| `$channelRtcRegions[canal]` | Consulta as regiões RTC de um canal visível no servidor atual. |  |
| `$channels` | Lista os canais do servidor atual por posição. |  |
| `$channelSlowmode[canal]` | Consulta o modo lento de um canal visível no servidor atual. |  |
| `$createChannel[nome;tipo?;categoria?]` | Cria um canal e mostra os dados. |  |
| `$createForumTag[canal;nome;moderada?]` | Cria uma tag e retorna as tags atuais do fórum ou canal de mídia. |  |
| `$createLinkChannel[nome;url;categoria?]` | Cria um canal de link com autorização do autor e do bot. |  |
| `$deleteChannel[canal]` | Apaga um canal. |  |
| `$deleteChannelOverwrite[canal;alvo;motivo?]` | Remove overwrite local com ManageRoles de autor e bot e hierarquia do alvo. |  |
| `$deleteForumTag[canal;tag]` | Remove uma tag e retorna as tags restantes do canal. |  |
| `$editChannel[canal;nome?;topico?;slowmode?]` | Edita um canal; vazio mantém. |  |
| `$editForumTag[canal;tag;nome;moderada?]` | Altera uma tag e retorna as tags atuais do canal. |  |
| `$editLinkChannel[canal;url;motivo?]` | Altera a URL de um canal de link do servidor atual. |  |
| `$fetchSlowmode[canal?]` | Consulta modo lento atualizado do canal do servidor atual. |  |
| `$followAnnouncement[anúncio;destino]` | Segue um canal de anúncios no destino; exige ManageWebhooks de autor e bot nos dois canais. |  |
| `$moveChannel[canal;posição]` | Move um canal para a posição indicada, a partir de 0. |  |
| `$pinPrivateChannel[fixar]` | Fixa (true) ou desafixa (false) a conversa privada atual. Somente donos do bot que participam da conversa. |  |
| `$removeRecipient[usuário]` | Altera destinatário somente no grupo DM atual; adicionar exige dono, remover terceiros também. Não altera o bot. |  |
| `$rtcRegions[canal?]` | Lista regiões RTC do canal de voz do servidor atual. |  |
| `$sendTyping[canal?]` | Envia indicação de digitação no servidor atual; exige SendMessages de autor e bot. |  |
| `$setCategory[canal;categoria;motivo?]` | Define a categoria do canal; categoria vazia remove o vínculo. |  |
| `$setChannelPositions[posições]` | Reposiciona de 1 a 100 canais por id/position; valida todos no servidor atual com ManageChannels de autor e bot. |  |
| `$setContentWarning[canal;nível;texto?;motivo?]` | Define aviso de conteúdo: 0 herda, 1 ativa, vazio remove o override. |  |
| `$setDefaultForumLayout[canal;layout]` | Define layout default/list/grid do fórum; vazio remove override. Exige ManageChannels de autor e bot. |  |
| `$sharedPrivateChannelIDs` | Lista IDs de conversas privadas em comum com o bot. Só donos do bot em uma DM individual. |  |
| `$slowmode[segundos;canal?]` | Define o modo lento (0 a 21600s). |  |
| `$typing` | Envia indicador de digitação no canal atual; exige SendMessages de autor e bot. |  |

## collectors

| Função | Descrição | Aliases |
|---|---|---|
| `$awaitMessage[segundos;usuario?;canal?]` | Aguarda mensagem e retorna o conteúdo ou vazio em timeout. |  |
| `$awaitReaction[segundos;emoji?;mensagem?]` | Aguarda reação e retorna o userID ou vazio em timeout. |  |
| `$collectMessages[tempoMs;máximo?;usuário?;contém?]` | Coleta até 20 mensagens no canal atual em até 30000 ms; somente dados normalizados e filtros declarativos. |  |
| `$collectReactions[mensagem;tempoMs;máximo?;usuário?;emojis?]` | Coleta até 20 reações no canal atual em até 30000 ms; emojis opcional é um array de até 10 textos. |  |
| `$confirm[segundos;texto?]` | Pede confirmação com ✅/❌ e retorna boolean. |  |

## context

| Função | Descrição | Aliases |
|---|---|---|
| `$arg[nome]` | Argumento declarativo convertido. |  |
| `$authorID` | ID do autor. |  |
| `$authorName` | Nome do autor. |  |
| `$botID` | ID do bot. |  |
| `$caseID` | ID do último caso criado nesta execução. |  |
| `$channelID` | ID do canal; vazio se o evento não tiver canal. |  |
| `$guildID` | ID do servidor; vazio em DM. |  |
| `$help` | Ajuda dos comandos registrados. |  |
| `$mentioned[posição]` | Menção por posição, começando em 1; vazio se ausente. |  |
| `$message[posição?]` | Texto dos argumentos, ou argumento por posição começando em 0. |  |
| `$messageID` | ID da mensagem. |  |
| `$messageSlice[início;fim?]` | Fatia de argumentos, índice inicial 0 e fim exclusivo. |  |
| `$ping` | Latência do gateway em ms. |  |
| `$username` | Nome do autor. |  |

## embeds

| Função | Descrição | Aliases |
|---|---|---|
| `$addEmbed[lista;embed]` | Retorna nova lista de embeds com o embed no final, respeitando o limite de 10. |  |
| `$addField[embed;nome;valor;inline?]` | Retorna cópia do embed com um campo adicionado ao final. |  |
| `$author[nome;url?;iconURL?]` | Autor do embed, com link e ícone opcionais (HTTP/HTTPS). |  |
| `$color[#RRGGBB\|r,g,b\|nome]` | Cor do embed: #RRGGBB, tupla r,g,b (0 a 255) ou nome simples (red, blue, green...). |  |
| `$description[texto]` | Parte de embed. |  |
| `$editField[embed;índice;nome;valor;inline?]` | Retorna cópia do embed com o campo de índice substituído. Sem inline, mantém o valor anterior. |  |
| `$embed[parte;parte;...]` | Combina partes tipadas de embed. Separe-as por ponto e vírgula. |  |
| `$embedFromObject[objeto\|json]` | Monta um embed a partir de objeto ou texto JSON, com as mesmas regras de $embed. Campos de resposta do Fluxer são descartados. |  |
| `$embeds[embed;embed;...]` | Monta lista de até 10 embeds validados, para $reply, $sendMessage ou $editMessage. |  |
| `$embedTimestamp[iso\|agora]` | Data do embed em ISO-8601 com fuso, ou "agora" para o instante atual. |  |
| `$field[nome;valor;inline?]` | Campo de embed. O valor pode ser vazio quando o campo é inline. |  |
| `$fields[array]` | Campos de embed a partir de um array de objetos {name, value, inline} ou de arrays [nome, valor, inline?]. |  |
| `$footer[texto]` | Parte de embed. |  |
| `$footerIcon[iconURL]` | Ícone do rodapé do embed (HTTP/HTTPS). Use depois de $footer. |  |
| `$image[url]` | Imagem ou miniatura do embed (HTTP/HTTPS). |  |
| `$imageAlt[descrição]` | Texto alternativo da imagem do embed. |  |
| `$removeField[embed;índice]` | Retorna cópia do embed sem o campo de índice indicado, começando em 0. |  |
| `$thumbnail[url]` | Imagem ou miniatura do embed (HTTP/HTTPS). |  |
| `$thumbnailAlt[descrição]` | Texto alternativo da miniatura do embed. |  |
| `$title[texto]` | Parte de embed. |  |
| `$url[url]` | URL clicável do título do embed (HTTP/HTTPS). |  |

## events

| Função | Descrição | Aliases |
|---|---|---|
| `$eventChannelID` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventContent` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventData[caminho?;padrão?]` | Lê o payload normalizado e redigido do evento por caminho com pontos e índices, ex. "old.name"; sem caminho retorna o objeto inteiro e ausências retornam o padrão ou null. |  |
| `$eventEmoji` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventErrorCode` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventErrorMessage` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventGuildID` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventMessageID` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventName` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventOldContent` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |
| `$eventUserID` | Consulta o campo do evento; requer contexto de evento e preserva ausências como null. |  |

## expressions

| Função | Descrição | Aliases |
|---|---|---|
| `$cloneEmoji[idOrigem]` | Clona expressão de outro servidor para o atual; exige ManageExpressions. |  |
| `$cloneSticker[idOrigem]` | Clona expressão de outro servidor para o atual; exige ManageExpressions. |  |
| `$createEmoji[nome;url]` | Exige ManageExpressions de autor e bot antes de baixar a imagem por HTTP, converter para base64 e criar emoji no servidor. |  |
| `$createEmojisBulk[emojis]` | Cria de 1 a 50 emojis com name e image em base64; retorna success e failed sem ocultar falhas parciais. |  |
| `$createSticker[nome;imagemBase64;descrição?;tags?;motivo?]` | Cria sticker com imagem em base64; tags separadas por vírgula. |  |
| `$createStickersBulk[figurinhas]` | Cria de 1 a 50 figurinhas base64, até 10 MB; valida o lote inteiro, exige ManageExpressions e preserva success/failed. |  |
| `$deleteEmoji[nomeOuID]` | Apaga emoji do servidor. |  |
| `$deleteSticker[nomeOuID;motivo?]` | Apaga um sticker do servidor. |  |
| `$editEmoji[nomeOuID;novoNome;motivo?]` | Renomeia um emoji do servidor e retorna suas informações. |  |
| `$editSticker[nomeOuID;novoNome?;descrição?;motivo?]` | Edita sticker; nome vazio mantém e descrição vazia limpa. |  |
| `$emoji[nomeOuID;propriedade?]` | Busca emoji do servidor por ID, nome ou menção. |  |
| `$emojis` | Lista emojis do servidor atual. |  |
| `$sticker[nomeOuID;propriedade?]` | Busca sticker do servidor por ID ou nome. |  |
| `$stickers` | Lista stickers do servidor atual. |  |

## flow

| Função | Descrição | Aliases |
|---|---|---|
| `$get[nome]` | Recupera variável local preservando seu tipo. |  |
| `$if[condição;então;senão?]` | Avalia somente o ramo escolhido. |  |
| `$let[nome;valor]` | Define variável local sem produzir texto. |  |
| `$stop` | Encerra a execução sem resposta automática. |  |
| `$throw[mensagem]` | Emite erro explícito. |  |
| `$try[operação;fallback]` | Captura erros de operações; guards, limites e ações parciais continuam sendo erros. |  |

## gateway

| Função | Descrição | Aliases |
|---|---|---|
| `$clusterInfo[id?]` | Retorna total e até 100 runtimes com ID e status, ou filtra por ID; somente donos do bot. |  |
| `$fetchGatewayMembers[opções?]` | Busca membros do servidor atual com ManageGuild de autor e bot; até 100 por query/limit ou userIDs, presences e timeoutMs de até 30000. |  |
| `$gatewayConstants` | Retorna constantes públicas de sharding, janela de resume e códigos de fechamento. |  |
| `$gatewaySessionFresh[atualizadoMs;ttlMs?;agoraMs?]` | Compara apenas timestamps com a janela de resume; não acessa credenciais ou sessão ativa. |  |
| `$gatewayShouldReconnect[código]` | Classifica um código de fechamento; nunca reconecta o bot. |  |
| `$gatewayStatus` | Retorna URL, quantidade, status e latência dos shards; somente donos do bot. Vazio se desconectado. |  |
| `$guildMatchesShard[servidor;shard;total]` | Verifica se o servidor pertence ao shard informado, sem acessar o gateway. |  |
| `$normalizeGatewayPayload[objeto]` | Normaliza o envelope JSON fornecido pelo próprio script; não lê nem envia payloads do gateway. |  |
| `$recommendedShardCount[servidores;servidoresPorShard?]` | Calcula o total recomendado de shards a partir do número de servidores. |  |
| `$requestChannelCounts[canais]` | Solicita contagens de até 20 canais visíveis do servidor atual, sem aguardar os eventos. |  |
| `$requestForumUnreads[canal;threads]` | Solicita não lidos de até 20 posts visíveis do fórum atual; objetos com threadID e ackMessageID opcional. |  |
| `$requestGatewayMembers[opções?]` | Solicita membros no servidor atual com ManageGuild de autor e bot; até 100 por query/limit ou userIDs, com presences opcional. |  |
| `$requestGuildCounts` | Solicita contagens no servidor atual sem aguardar o evento; exige ManageGuild de autor e bot. |  |
| `$restDefaults` | Retorna API, versão, locale e user agent padrão do SDK; não envia requisições. |  |
| `$restRateLimits[operações]` | Simula até 20 operações setBucket/getBucket/setGlobalReset/getGlobalReset/getWaitTime/updateFromHeaders/prune/size; não acessa os limites do bot. |  |
| `$shardIdForGuild[servidor?;shards?]` | Calcula o shard de um servidor; usa o servidor atual e o total do contexto se omitidos. |  |
| `$shardInfo` | Retorna id, ids locais, count e isLeader; vazio sem contexto de shard. |  |
| `$subscribeThreads[habilitar;threads?]` | Ativa ou desativa a assinatura de threads do servidor atual; somente donos do bot com ManageGuild de autor e bot, até 20 IDs. |  |

## guards

| Função | Descrição | Aliases |
|---|---|---|
| `$cooldown[duração;erro?]` | Cooldown por autor/canal/servidor/comando; erro aceita {remaining}. |  |
| `$onlyBotPerms[permissão;erro?]` | Exige permissão do bot no servidor. | `$requireBotPermission` |
| `$onlyIf[condição;erro]` | Encerra se a condição for falsa; aceita ==, !=, >, <, >= e <=. | `$require` |
| `$onlyPerms[permissão;erro?]` | Exige permissão do autor no servidor. | `$requirePermission` |
| `$requireBotReady` | Encerra a execução se o bot ainda não estiver pronto. |  |
| `$requireGuild[erro?]` | Exige execução em servidor. | `$onlyGuild` |

## instance

| Função | Descrição | Aliases |
|---|---|---|
| `$applicationInfo` | Retorna a aplicação autenticada sem clientSecret; somente donos do bot. |  |
| `$botReadiness` | Retorna ready, readyAt e uptimeMs; datas em milissegundos, ausentes antes de conectar. |  |
| `$discoveryCategories` | Lista categorias de discovery; somente donos do bot. |  |
| `$emojiMetadata[emoji]` | Retorna metadados do emoji pelo ID. |  |
| `$emojiSource[emoji]` | Consulta o servidor de origem de um emoji; somente donos do bot. |  |
| `$experiments` | Consulta experimentos da conta autenticada; somente donos do bot. |  |
| `$gatewayInfo` | Retorna URL, shards e limites de sessão do gateway; somente donos do bot. |  |
| `$instanceBadges[opções?]` | Lista badges da instância com filtros opcionais; somente donos do bot. |  |
| `$instanceInfo` | Retorna a descoberta da instância configurada; somente donos do bot. |  |
| `$oauthApplications` | Lista aplicações OAuth sem clientSecret; somente donos do bot. |  |
| `$operatorPassRelease` | Retorna a última edição pública do Operator Pass ou vazio. |  |
| `$operatorPassState[país?]` | Consulta fase, moeda, preço em unidades menores e limite do Operator Pass. |  |
| `$operatorPassWall[limite?;offset?]` | Lista até 100 operadores do mural público. O limite padrão é 25. |  |
| `$premiumPrices[país?;distribuição?]` | Consulta moeda, IDs e preços mensais e anuais em unidades menores. |  |
| `$publicApplication[aplicação]` | Lê o perfil público da aplicação sem credenciais ou URLs de redirecionamento. |  |
| `$reportFlow[alvo;interface?;idioma?]` | Consulta as opções para denunciar message, user ou guild. Aceita in_app ou dsa. Não envia denúncia. |  |
| `$resolveEmoji[emoji]` | Resolve emoji por texto, ID ou menção no servidor atual (quando disponível). |  |
| `$searchDiscoveryGuilds[opções?]` | Busca servidores discovery com opções JSON opcionais; somente donos do bot. |  |
| `$stickerMetadata[sticker]` | Retorna metadados do sticker pelo ID. |  |
| `$stickerSource[sticker]` | Consulta o servidor de origem de um sticker; somente donos do bot. |  |
| `$usernameTagAvailable[nome;tag]` | Informa se o nome e a tag estão disponíveis. Somente donos do bot. |  |

## invites

| Função | Descrição | Aliases |
|---|---|---|
| `$channelInvites[canal?]` | Lista convites do canal. Exige ManageChannels do autor e do bot. |  |
| `$createInvite[canal;maxUsos?;duracao?]` | Cria um convite; duração como 1h, 0 nunca expira. |  |
| `$deleteInvite[codigo]` | Apaga um convite por código ou URL. |  |
| `$invite[codigo]` | Mostra um convite por código ou URL. |  |
| `$inviteInfo[propriedade;código]` | Lê campo público de convite do servidor atual; objetos são JSON e null é vazio. |  |
| `$invites` | Lista convites do servidor; exige ManageGuild de autor e bot. |  |
| `$setVanity[código]` | Define convite personalizado; vazio remove. Exige ManageGuild. |  |
| `$vanity` | Obtém código e usos do convite personalizado do servidor. |  |

## language

| Função | Descrição | Aliases |
|---|---|---|
| `$abs[valor]` | Valor absoluto. |  |
| `$array[valor;...]` | Monta um array com os valores informados. |  |
| `$arrayChunk[array;tamanho]` | Divide array em grupos do tamanho indicado. |  |
| `$arrayConcat[array;...]` | Concatena arrays sem alterar os originais. |  |
| `$arrayDifference[array;outroArray]` | Itens únicos do primeiro array ausentes do segundo. Máximo de 1000 itens somados. |  |
| `$arrayEvery[array;expressão]` | Retorna false no primeiro item com expressão falsa; true se todos, inclusive array vazio. Usa $loopValue/$loopIndex; máximo 1000 itens. |  |
| `$arrayFilter[array;expressão]` | Retorna os itens cuja expressão é verdadeira. Usa $loopValue/$loopIndex; máximo 1000 itens. |  |
| `$arrayFind[array;expressão]` | Retorna o primeiro item com expressão verdadeira, ou null se ausente. Usa $loopValue/$loopIndex; máximo 1000 itens. |  |
| `$arrayFlat[array;profundidade?]` | Achata arrays; profundidade inteira entre 0 e 64. |  |
| `$arrayGet[array;índice;padrão?]` | Obtém item por índice; retorna padrão se ausente. |  |
| `$arrayIncludes[array;valor]` | Verifica se o array contém o valor. |  |
| `$arrayIndexOf[array;valor]` | Posição da primeira ocorrência, ou -1. |  |
| `$arrayIntersection[array;outroArray]` | Itens únicos do primeiro array presentes no segundo. Máximo de 1000 itens somados. |  |
| `$arrayJoin[array;separador]` | Junta itens convertidos para texto. |  |
| `$arrayLength[array]` | Quantidade de itens do array. |  |
| `$arrayMap[array;expressão]` | Retorna um array com o resultado da expressão para cada item. Usa $loopValue/$loopIndex; máximo 1000 itens. |  |
| `$arrayPush[array;valor;...]` | Retorna novo array com os valores adicionados. |  |
| `$arrayReduce[array;inicial;expressão]` | Reduz até 1000 itens usando $loopAccumulator, $loopValue e $loopIndex. |  |
| `$arrayReverse[array]` | Retorna cópia invertida do array. |  |
| `$arraySlice[array;início;fim?]` | Fatia do array; fim exclusivo. |  |
| `$arraySome[array;expressão]` | Retorna true no primeiro item com expressão verdadeira; false se nenhum. Usa $loopValue/$loopIndex; máximo 1000 itens. |  |
| `$arraySort[array;direção?]` | Ordena cópia do array; direção asc ou desc. |  |
| `$arraySortBy[array;chave;direção?]` | Ordena até 1000 itens por chaves de mesmo tipo, texto ou número; calculadas uma vez por item. Asc/desc preservam empates. |  |
| `$arraySortWith[array;comparador]` | Ordenação estável com expressão numérica negativa/zero/positiva; máximo 1000 itens e 10000 comparações. |  |
| `$arrayUnion[array;outroArray]` | União sem duplicados; preserva a ordem da primeira ocorrência. Máximo de 1000 itens somados. |  |
| `$arrayUnique[array]` | Remove duplicados, mantendo a primeira ocorrência. |  |
| `$break` | Encerra o loop mais próximo; exige corpo de repeat, forEach ou while. |  |
| `$caseCount` | Quantidade de casos do servidor atual. |  |
| `$caseList[página?;tamanho?]` | Lista casos do servidor; página 1-based, tamanho padrão 10, máximo 100. |  |
| `$ceil[valor]` | Arredonda para cima. |  |
| `$clamp[valor;mínimo;máximo]` | Limita valor ao intervalo. |  |
| `$continue` | Avança para a próxima iteração do loop mais próximo. |  |
| `$date[timestamp?;formato?;local?]` | Formata data; timestamp em ms, formato date/time/datetime/iso/relative. |  |
| `$decimal[a;operador;b;casas?]` | Aritmética decimal exata em texto, até 1000 dígitos; divisão usa 18 casas por padrão e empates arredondam para longe de zero. |  |
| `$decimalCompare[a;b]` | Compara decimais sem conversão para Number; retorna -1, 0 ou 1. |  |
| `$decimalRound[valor;casas]` | Arredonda decimal em texto; empates para longe de zero e zeros finais são removidos. |  |
| `$endsWith[texto;sufixo]` | Verifica sufixo do texto. |  |
| `$escapeMarkdown[texto]` | Escapa caracteres especiais de Markdown. |  |
| `$fixed[valor;casas?]` | Texto com casas decimais fixas. |  |
| `$floor[valor]` | Arredonda para baixo. |  |
| `$forEach[array;corpo;...]` | Concatena o corpo para cada item, com $loopValue e $loopIndex. |  |
| `$formatBytes[bytes;casas?;base?]` | Formata bytes não negativos; casas 0–6, base 1024 (KiB) ou 1000 (kB). |  |
| `$formatNumber[valor;local?]` | Formata número para o local informado. |  |
| `$fromBase[texto;base]` | Converte texto de base 2–36 para texto decimal exato; até 1024 dígitos, sem prefixos. |  |
| `$hasProp[valor;chave]` | Verifica propriedade própria de objeto. |  |
| `$includes[texto;busca]` | Verifica se o texto contém a busca. |  |
| `$incrementGuildVar[nome;delta?]` | Incrementa número persistente de forma atômica; retorna o novo valor. |  |
| `$incrementUserVar[nome;delta?]` | Incrementa número persistente de forma atômica; retorna o novo valor. |  |
| `$incrementVar[nome;delta?]` | Incrementa número persistente de forma atômica; retorna o novo valor. |  |
| `$jsonDecode[texto]` | Decodifica texto JSON. Erro se inválido. |  |
| `$jsonDelete[valor;caminho]` | Retorna cópia sem o caminho; remove índice de array. Caminho ausente não altera. |  |
| `$jsonEncode[valor]` | Codifica valor como texto JSON. |  |
| `$jsonEntries[valor]` | Lista valores ou pares de chaves e valores próprios de objeto ou array. |  |
| `$jsonGet[valor;caminho;padrão?]` | Lê caminho com pontos e índices, ex. "a.0.b". Retorna padrão se ausente. |  |
| `$jsonKeys[valor]` | Lista chaves próprias de objeto ou índices de array. |  |
| `$jsonMerge[valor;...]` | Mescla objetos em profundidade, sem mutar; o último valor vence e arrays são substituídos. |  |
| `$jsonSet[valor;caminho;novo]` | Retorna cópia com caminho alterado, sem mutar o original. |  |
| `$jsonValues[valor]` | Lista valores ou pares de chaves e valores próprios de objeto ou array. |  |
| `$loopAccumulator` | Acumulador atual de $arrayReduce; vazio fora da redução. |  |
| `$loopIndex` | Índice da iteração atual; vazio fora de loops. |  |
| `$loopValue` | Valor da iteração atual; vazio fora de loops. |  |
| `$mention[id;tipo?]` | Menciona user, role ou channel; ID deve ser numérico. |  |
| `$object[chave;valor;...]` | Monta objeto com pares chave;valor. Número ímpar de argumentos é erro. |  |
| `$padEnd[texto;tamanho;preenchimento?]` | Preenche à direita até o tamanho. |  |
| `$padStart[texto;tamanho;preenchimento?]` | Preenche à esquerda até o tamanho. |  |
| `$paginate[array;página;tamanho]` | Página 1-based do array. |  |
| `$parseDate[texto]` | Converte texto de data em milissegundos; erro se inválido. |  |
| `$percent[parte;total;casas?]` | Formata parte/total × 100 com %; total positivo, casas 0–6 (padrão 2). |  |
| `$pullGuildVar[nome;valor]` | Remove todas as ocorrências do valor em array persistente. |  |
| `$pullUserVar[nome;valor]` | Remove todas as ocorrências do valor em array persistente. |  |
| `$pullVar[nome;valor]` | Remove todas as ocorrências do valor em array persistente. |  |
| `$pushGuildVar[nome;valor]` | Adiciona item a array persistente; cria se ausente. |  |
| `$pushUserVar[nome;valor]` | Adiciona item a array persistente; cria se ausente. |  |
| `$pushVar[nome;valor]` | Adiciona item a array persistente; cria se ausente. |  |
| `$range[início;fim;passo?]` | Sequência de números; no máximo 1000 itens. |  |
| `$regexMatch[texto;padrão;flags?;timeoutMs?]` | Regex em worker isolado; flags gimsu, prazo padrão 500 ms, até 1000 correspondências e saída limitada. |  |
| `$regexReplace[texto;padrão;substituição;flags?;timeoutMs?]` | Regex em worker isolado; flags gimsu, prazo padrão 500 ms, até 1000 correspondências e saída limitada. |  |
| `$regexTest[texto;padrão;flags?;timeoutMs?]` | Regex em worker isolado; flags gimsu, prazo padrão 500 ms, até 1000 correspondências e saída limitada. |  |
| `$relativeTime[timestamp;local?]` | Descreve distância até agora, ex. "há 2 dias". |  |
| `$repeat[vezes;corpo;...]` | Repete o corpo reavaliando a cada iteração; retorna a concatenação. |  |
| `$repeatText[texto;vezes]` | Repete texto; no máximo 100000 caracteres. |  |
| `$round[valor;casas?]` | Arredonda com casas decimais. |  |
| `$setGuildVarPath[nome;caminho;novo]` | Atualiza caminho em objeto persistente de forma atômica; cria a estrutura ausente e retorna o valor completo. |  |
| `$setUserVarPath[nome;caminho;novo]` | Atualiza caminho em objeto persistente de forma atômica; cria a estrutura ausente e retorna o valor completo. |  |
| `$setVarPath[nome;caminho;novo]` | Atualiza caminho em objeto persistente de forma atômica; cria a estrutura ausente e retorna o valor completo. |  |
| `$sliceText[texto;início;fim?]` | Fatia caracteres; fim exclusivo. |  |
| `$sortLeft` | Item da esquerda no comparador de arraySortWith; vazio fora dele. |  |
| `$sortRight` | Item da direita no comparador de arraySortWith; vazio fora dele. |  |
| `$split[texto;separador]` | Divide texto; separador vazio retorna caracteres. |  |
| `$startsWith[texto;prefixo]` | Verifica prefixo do texto. |  |
| `$toBase[inteiroDecimal;base]` | Converte inteiro seguro ou texto decimal exato para base 2–36; até 1024 dígitos de entrada. |  |
| `$truncate[texto;limite;sufixo?]` | Corta texto no limite e adiciona sufixo. |  |
| `$while[condição;corpo;...]` | Reavalia condição e corpo; máximo 1000 iterações, com cancelamento e orçamento compartilhados. |  |

## messages

| Função | Descrição | Aliases |
|---|---|---|
| `$acknowledgePins` | Atualiza o estado de leitura somente do canal atual; exige ReadMessageHistory de autor e bot. |  |
| `$attachment[url;nome?]` | Monta especificação de anexo sem enviar. |  |
| `$bulkDelete[mensagens;canal?]` | Apaga de 1 a 100 IDs com ManageMessages de autor e bot; preserva resultado parcial sem repetir a API. |  |
| `$bulkDeleteMyMessages[limite?;canal?]` | Apaga somente mensagens do bot em janela de até 100 mensagens; exige ManageMessages de autor e bot, sem rota global de sessão. |  |
| `$bulkFetchMessages[janelas]` | Busca mensagens normalizadas em até 10 canais visíveis (até 100 mensagens no total); cada janela tem channelID, limit e um cursor opcional. |  |
| `$cachedMessage[mensagem]` | Consulta uma mensagem no cache do canal atual, sem busca de mensagem no Fluxer; retorna null se ausente. |  |
| `$clearReactions[mensagem;emoji?;canal?]` | Remove todas as reações ou somente as de um emoji. |  |
| `$clearReadState` | Atualiza o estado de leitura somente do canal atual; exige ReadMessageHistory de autor e bot. |  |
| `$createDM[usuário]` | Abre DM com usuário por ID, sem enviar mensagem; retorna canal normalizado. |  |
| `$createPoll[pergunta;opções;horas?;múltipla?;anônima?]` | Cria enquete no canal atual com opções de $array. Retorna o ID da mensagem. |  |
| `$crosspost[mensagem;canal?]` | Publica uma mensagem de anúncio; exige ManageMessages de autor e bot no canal. |  |
| `$crosspostSource[mensagem;canal?]` | Consulta a origem de uma mensagem crosspostada; exige ReadMessageHistory de autor e bot no canal. |  |
| `$deleteAttachment[mensagem;anexo;canal?]` | Remove anexo de mensagem; autor próprio ou ManageMessages, sempre com autoridade do bot. |  |
| `$deleteMessage[canalID;mensagemID]` | Apaga mensagem. |  |
| `$deleteMyChannelMessages` | Pede exclusão de todas as mensagens do bot no canal atual e suas threads. Somente donos do bot. Autor e bot precisam de ManageMessages e SendMessages. |  |
| `$dm[usuário;conteúdo]` | Envia mensagem direta e retorna o ID; não menciona usuários automaticamente. |  |
| `$editMessage[canalID;mensagemID;texto ou embed]` | Edita mensagem. |  |
| `$endPoll[mensagem]` | Encerra uma enquete do bot no canal atual. Exige ManageMessages do autor. |  |
| `$fetchMessage[canal;mensagem;propriedade?]` | Busca uma mensagem e retorna objeto ou propriedade. |  |
| `$fileBase64[base64;nome;descrição?;spoiler?]` | Monta anexo base64 para $sendAttachments; spoiler aceita true/false, sem enviar. |  |
| `$forward[destino;canalOrigem;mensagem]` | Encaminha uma mensagem para outro canal e retorna o novo ID. |  |
| `$messageOptions[tts?;stickerIds?;flags?]` | Opções de envio para mesclar com $jsonMerge e um payload com conteúdo ou embeds. TTS exige SendTtsMessages; menções, MentionEveryone. |  |
| `$messages[canal;limite?;before?;after?;around?]` | Lista mensagens, da mais recente para a mais antiga; aceita somente um cursor por chamada. |  |
| `$pin[mensagem;canal?]` | Fixa uma mensagem no canal. |  |
| `$pinnedMessages[canal?;limite?]` | Lista mensagens fixadas, da mais recente para a mais antiga. |  |
| `$pinnedMessagesPage[canal?;limite?;before?]` | Pagina mensagens por data de fixação; retorna messages, pinnedAt, hasMore e nextBefore. Cursor ISO da página anterior. |  |
| `$pollInfo[mensagem]` | Consulta a enquete e os resultados públicos da mensagem. Retorna vazio se não houver enquete. |  |
| `$pollVoters[mensagem;resposta;limite?;após?]` | Lista IDs de votantes de enquete pública com resultados visíveis. |  |
| `$preloadMessages[canais]` | Busca a última mensagem de até 100 canais; recebe array de IDs e retorna objeto por canal. |  |
| `$purgeMessages[limite;autor?;canal?]` | Apaga até 100 mensagens recentes com filtro opcional; exige ManageMessages de autor e bot. |  |
| `$react[emoji]` | Reage à mensagem que executou o comando. |  |
| `$reactionInfo[propriedade;emoji;mensagem;canal?]` | Lê agregado de reação de uma mensagem; vazio se ausente, objetos são JSON. |  |
| `$reactionUsers[mensagem;emoji;limite?;após?;canal?]` | Lista IDs de usuários que reagiram; limite de 1 a 100 e cursor por usuário. |  |
| `$reactionUsersPage[mensagem;emoji;limite?;após?;canal?]` | Retorna users com IDs, hasMore e nextAfter; limite de 1 a 100 e cursor por usuário. |  |
| `$refreshAttachmentUrls[urls]` | Renova até 50 URLs de anexos; somente donos do bot. |  |
| `$removeReaction[mensagem;emoji;usuário?;canal?]` | Remove a reação do bot ou de um usuário da mensagem. |  |
| `$reply[texto ou embed]` | Responde sem pings e sem produzir texto adicional. |  |
| `$searchMessages[texto;canal?;limite?;cursor?;autor?]` | Busca mensagens; retorna indexing, messages, total e cursor. Cursor é array retornado pela página anterior. |  |
| `$searchMessagesAdvanced[opções]` | Busca por filtros de conteúdo, IDs, autores, menções, anexos, datas e ordem; texto é opcional. Até 100 resultados, opções de até 32 KiB; page ou cursor exclusivos. |  |
| `$sendAttachments[canal;array;conteúdo?]` | Envia de 1 a 10 anexos URL/base64 na mesma mensagem, com até 10 MB de bytes. |  |
| `$sendFileBase64[canal;base64;nome;conteúdo?]` | Decodifica base64 e envia um anexo binário, retornando o ID. |  |
| `$sendFiles[canal;url;nome?;conteudo?]` | Envia um anexo e retorna o ID da mensagem. |  |
| `$sendMessage[canalID;texto ou embed]` | Envia e retorna o ID da mensagem. |  |
| `$unpin[mensagem;canal?]` | Desafixa uma mensagem do canal. |  |

## moderation

| Função | Descrição | Aliases |
|---|---|---|
| `$ban[usuário;motivo;diasDeHistórico?]` | Modera com guards e hierarquia, sem criar caso. |  |
| `$deafenMember[usuário;ativar;motivo]` | Modera voz com permissões e hierarquia. |  |
| `$kick[usuário;motivo]` | Modera com guards e hierarquia, sem criar caso. |  |
| `$modBan[usuário;motivo;diasDeHistórico?]` | Modera com guards e hierarquia e cria caso; define $caseID. |  |
| `$modDeafenMember[usuário;ativar;motivo]` | Modera voz com permissões e hierarquia, registra caso e define $caseID. |  |
| `$modKick[usuário;motivo]` | Modera com guards e hierarquia e cria caso; define $caseID. |  |
| `$modMoveMember[usuário;canalOuVazio;motivo]` | Modera voz com permissões e hierarquia, registra caso e define $caseID. |  |
| `$modMuteMember[usuário;ativar;motivo]` | Modera voz com permissões e hierarquia, registra caso e define $caseID. |  |
| `$modTimeout[usuário;duração;motivo]` | Modera com guards e hierarquia e cria caso; define $caseID. |  |
| `$modUnban[usuário;motivo]` | Modera com guards e hierarquia e cria caso; define $caseID. |  |
| `$moveMember[usuário;canalOuVazio;motivo]` | Modera voz com permissões e hierarquia. |  |
| `$muteMember[usuário;ativar;motivo]` | Modera voz com permissões e hierarquia. |  |
| `$timeout[usuário;duração;motivo]` | Modera com guards e hierarquia, sem criar caso. |  |
| `$unban[usuário;motivo]` | Modera com guards e hierarquia, sem criar caso. |  |

## music

| Função | Descrição | Aliases |
|---|---|---|
| `$musicClear` | Controla o player; exige mesmo canal de voz ou MoveMembers. |  |
| `$musicFilters[json?]` | Consulta ou substitui filtros padrão via JSON estrito (até 5000 caracteres); exige mesmo canal ou MoveMembers. |  |
| `$musicLoop[off\|track\|queue?]` | Consulta ou define loop; exige mesmo canal ou MoveMembers. |  |
| `$musicMove[de;para]` | Move faixa na fila; índices desde 1. Exige mesmo canal ou MoveMembers. |  |
| `$musicNowPlaying` | Retorna faixa atual, posição em ms, pausa, volume e loop, sem encoded. |  |
| `$musicPause` | Controla o player; exige mesmo canal de voz ou MoveMembers. |  |
| `$musicPlay[busca;índice?]` | Enfileira uma faixa da busca/playlist (índice desde 1), conecta à voz do autor e inicia se ocioso. |  |
| `$musicQueue[página?]` | Lista até 25 faixas da fila; páginas começam em 1. |  |
| `$musicRemove[índice;quantidade?]` | Remove até 25 faixas da fila (índice desde 1); exige mesmo canal ou MoveMembers. |  |
| `$musicResume` | Controla o player; exige mesmo canal de voz ou MoveMembers. |  |
| `$musicSearch[busca;limite?]` | Busca até 25 faixas; busca de até 500 caracteres, sem blobs encoded. |  |
| `$musicSeek[ms]` | Busca posição em milissegundos; exige faixa com seek e mesmo canal ou MoveMembers. |  |
| `$musicShuffle` | Controla o player; exige mesmo canal de voz ou MoveMembers. |  |
| `$musicSkip` | Controla o player; exige mesmo canal de voz ou MoveMembers. |  |
| `$musicStop[limparFila?]` | Para reprodução; limpa fila por padrão. Exige mesmo canal ou MoveMembers. |  |
| `$musicVolume[volume?]` | Consulta ou define volume inteiro de 0 a 200; exige mesmo canal ou MoveMembers. |  |

## network

| Função | Descrição | Aliases |
|---|---|---|
| `$http[método;url;corpo?;cabeçalhos?]` | Executa requisição HTTP com timeout e limite de resposta; retorna o corpo. |  |
| `$httpChunk` | Trecho UTF-8 atual de httpStream; vazio fora do callback. |  |
| `$httpChunkIndex` | Índice do trecho textual de httpStream, começando em zero; vazio fora dele. |  |
| `$httpJson[método;url;corpo?;cabeçalhos?]` | Como $http, mas decodifica a resposta como JSON. |  |
| `$httpMultipart[método;url;partes;cabeçalhos?]` | Envia partes de formulário com value textual ou base64 binário; retorna o corpo da resposta. |  |
| `$httpStream[método;url;callback;corpo?;cabeçalhos?]` | Consome resposta por trechos UTF-8 e reavalia callback; até 1000 chunks, com backpressure, cancelamento e política HTTP do comando. |  |

## roles

| Função | Descrição | Aliases |
|---|---|---|
| `$addRole[usuário;cargo]` | Adiciona cargo ao usuário. |  |
| `$botRole[cargo;adicionar]` | Adiciona (true) ou remove (false) um cargo do bot. Exige ManageRoles dos dois e hierarquia. |  |
| `$createRole[nome;cor?;permissões?]` | Cria cargo; cor #RRGGBB ou número; permissões separadas por vírgula. |  |
| `$deleteRole[cargo]` | Exclui cargo do servidor. |  |
| `$editRole[cargo;nome?;cor?;permissões?]` | Edita cargo; texto vazio mantém cada campo. |  |
| `$hasRole[usuário;cargo]` | Verifica se o usuário possui o cargo. |  |
| `$moveRole[cargo;posição]` | Move cargo com autorização e hierarquia do autor e do bot; posição a partir de 1. |  |
| `$removeRole[usuário;cargo]` | Remove cargo do usuário. |  |
| `$replaceSelfAssignableRoles[seções]` | Substitui todas as seções de cargos selecionáveis. Lista vazia apaga todas. Somente o dono do servidor. |  |
| `$resetRoleHoistPositions` | Zera separadores de cargos; exige ManageRoles e hierarquia em todos os cargos afetados. |  |
| `$role[cargo;propriedade?]` | Resolve cargo do servidor atual; retorna o cargo ou uma propriedade. |  |
| `$roleHasPermission[cargo;permissão]` | Verifica uma permissão do cargo no servidor atual, respeitando Administrator. |  |
| `$roleMemberCounts` | Conta membros por cargo sem @everyone. Exige ManageRoles de autor e bot. |  |
| `$roles` | Lista cargos do servidor ordenados por posição. |  |
| `$setMemberRoles[usuário;cargos;motivo]` | Substitui cargos do membro de forma atômica; até 100 IDs como textos, array vazio limpa. Exige ManageRoles e hierarquia. |  |
| `$setRoleHoistPositions[posições]` | Define separadores de 1 a 100 cargos por id/position; null equivale a zero. Exige ManageRoles e hierarquia. |  |
| `$setRolePositions[posições]` | Reposiciona de 1 a 100 cargos por id/position; valida lote, permissões e hierarquia inteira antes da API. |  |

## schedule

| Função | Descrição | Aliases |
|---|---|---|
| `$editSchedule[id;opções]` | Edita seu agendamento, cron/fuso, política e retry; interval ou cron null remove a repetição correspondente. |  |
| `$failedSchedules` | Lista suas execuções agendadas encerradas com falha. |  |
| `$pauseSchedule[id]` | Pausa seu agendamento, preservando o vencimento e a política de retry. |  |
| `$resumeSchedule[id;duração?]` | Retoma seu agendamento; duração opcional define novo vencimento a partir de agora. |  |
| `$retrySchedule[execução;duração?]` | Reagenda uma falha operacional sua; guards e efeitos de moderação impedem reexecução. |  |
| `$schedule[duração;comando;entrada?;retry?]` | Agenda execução única; retry recebe maxAttempts, retryDelayMs, retryBackoff, retryJitter e priority (-1000 a 1000). |  |
| `$scheduleCron[expressão;fuso;comando;entrada?;opções?]` | Agenda cron de cinco campos em fuso IANA; opções recebem missedRun (run-once ou skip) e retry com jitter e priority. |  |
| `$scheduleEvery[duração;comando;entrada?;retry?]` | Agenda execução repetida; retry recebe maxAttempts, retryDelayMs, retryBackoff, retryJitter e priority (-1000 a 1000). |  |
| `$scheduleHistory` | Lista o histórico dos seus agendamentos no servidor atual. |  |
| `$schedules` | Lista agendamentos do servidor atual. |  |
| `$unschedule[id]` | Cancela um agendamento; retorna true/false. |  |

## sdk

| Função | Descrição | Aliases |
|---|---|---|
| `$cdnURL[tipo;id?;idDoMembroOuHashOuTamanho?;hashOuTamanhoOuFormato?;tamanhoOuFormato?;formato?]` | Usa a instância atual, sem rede. Tipos: media/static (só a base); defaultAvatar (ID/índice); avatar/displayAvatar/banner (ID;hash?;tamanho?;formato?); memberAvatar/memberBanner (servidor;usuário;hash?;tamanho?;formato?); guildIcon/guildBanner/guildSplash (servidor;hash?;tamanho?); emoji/sticker (ID;tamanho?;animado?). Hash ausente retorna null ou o avatar padrão para displayAvatar. |  |
| `$flags[família;operação;máscara?;outra?]` | Famílias: bits, permissions, message, user, publicUser, systemChannel, threadMember, memberProfile, attachment, embedMedia, gatewayIdentify, guildOperations. Operações: table, resolve, add, remove, equals, has, any, missing, names, serialize. Máscaras até 128 bits: nome, decimal ou lista (128 valores, 4 níveis); máscaras retornam texto decimal. Em permissions, Administrator implica todas nas consultas. |  |
| `$instanceValue[operação;valor?]` | Calcula valores sem discovery de rede: normalize/discoveryURL (URL base), parse (documento), resolve (documento ou endpoints parciais; omitido usa padrões). Não altera o client. |  |
| `$inviteURL[código;base?]` | Monta URL de convite sem consultar a rede. Usa a base da instância se omitida. |  |
| `$sdkCacheLimit[normalizeOuResolve;valor?;padrão?]` | Calcula limites de cache sem ler ou alterar o cache real: normalize (valor ou vazio;padrão) ou resolve (objeto opcional). null representa limite infinito. |  |
| `$sdkCollection[operação;pares;arg1?;arg2?;arg3?]` | Coleção local de até 1000 pares únicos [chave, valor], sem acesso ao cache real. Operações: clone, concat (outros pares), first/last/random (quantidade?), values, text, describe (capacidade?), set (chave;valor;capacidade?), partition (predicado), sweep (predicado?). Predicados usam $loopValue (par) e $loopIndex. set retorna entries/evicted (par menos recentemente usado removido ou null); sweep retorna entries/removed. |  |
| `$sdkConstant[nome;chave?]` | Lê uma constante ou chave própria da lista permitida do SDK (ex.: ChannelType, ErrorCodes, DEFAULT_INSTANCE_ENDPOINTS). BigInt vira texto decimal; chave ausente retorna null. |  |
| `$sdkError[infoOuTextoOuIsFluxer;operação]` | Executa uma vez e captura só erros reais do SDK. info retorna metadados permitidos, text resume tipo/código e isFluxer testa FluxerError. Em caso de sucesso retorna null ou false. Nunca expõe mensagem, URL, corpo ou causa; outros erros se propagam. |  |
| `$sdkFormat[operação;valor;opção?;sufixo?]` | Formata valores: color (inteiro→hex), resolveColor (hex, RGB ou inteiro tipado), timestamp (epoch em ms;estilo?), emoji (objeto de parseEmoji), truncate (texto;limite;sufixo?). |  |
| `$sdkParse[operação;valor;prefixo?]` | Analisa valores sem rede. Operações: prefix (texto;prefixo), userMention, roleMention, emoji, shortcode, guildInvite, groupDmInvite, uploadedAttachment, isRecord, record, number e string. Tipos incompatíveis retornam null ou false. |  |
| `$snowflake[operação;valor]` | Operações: valid, parse (decimal exato como texto), timestamp (ms), date (ISO), deconstruct (campos e data ISO), fromTimestamp (ms→decimal). Use texto para IDs grandes. |  |

## storage

| Função | Descrição | Aliases |
|---|---|---|
| `$case[número]` | Consulta caso do servidor atual. |  |
| `$dataTransaction[operações]` | Executa atomicamente 1–100 operações JSON get/set/delete/increment/expire/ttl entre escopos; retorna resultados na ordem. |  |
| `$deleteGuildVar[nome]` | Remove variável persistente do escopo. |  |
| `$deleteUserVar[nome]` | Remove variável persistente do escopo. |  |
| `$deleteVar[nome]` | Remove variável persistente do escopo. |  |
| `$expireGuildVar[nome;ttlMs]` | Define expiração em milissegundos; null remove TTL, zero expira imediatamente. Retorna se o valor existia. |  |
| `$expireUserVar[nome;ttlMs]` | Define expiração em milissegundos; null remove TTL, zero expira imediatamente. Retorna se o valor existia. |  |
| `$expireVar[nome;ttlMs]` | Define expiração em milissegundos; null remove TTL, zero expira imediatamente. Retorna se o valor existia. |  |
| `$getGuildVar[nome;padrão?]` | Lê variável persistente do escopo. |  |
| `$getUserVar[nome;padrão?]` | Lê variável persistente do escopo. |  |
| `$getVar[nome;padrão?]` | Lê variável persistente do escopo. |  |
| `$queryVars[escopo;opções?]` | Consulta prefixo de variáveis global/guild/user; opções prefix, after e limit (1–100); retorna entries e nextCursor. |  |
| `$setGuildVar[nome;valor;ttlMs?]` | Salva variável do escopo; TTL opcional em milissegundos. Sem TTL, o valor é persistente. |  |
| `$setUserVar[nome;valor;ttlMs?]` | Salva variável do escopo; TTL opcional em milissegundos. Sem TTL, o valor é persistente. |  |
| `$setVar[nome;valor;ttlMs?]` | Salva variável do escopo; TTL opcional em milissegundos. Sem TTL, o valor é persistente. |  |
| `$ttlGuildVar[nome]` | Retorna TTL restante em milissegundos; -1 persistente, -2 ausente ou expirada. |  |
| `$ttlUserVar[nome]` | Retorna TTL restante em milissegundos; -1 persistente, -2 ausente ou expirada. |  |
| `$ttlVar[nome]` | Retorna TTL restante em milissegundos; -1 persistente, -2 ausente ou expirada. |  |

## threads

| Função | Descrição | Aliases |
|---|---|---|
| `$activeThreads` | Lista threads ativas do servidor e suas associações. |  |
| `$addThreadMember[thread;usuário]` | Adiciona ou remove um membro da thread. |  |
| `$archivedThreads[canal;tipo?;limite?;antes?]` | Pagina threads arquivadas: public/private usam timestamp ISO; joined usa ID. |  |
| `$archiveThread[thread;bloquear?]` | Arquiva thread; bloquear aceita true/false. |  |
| `$createThread[nome;canal?;mensagem?;arquivamento?]` | Cria thread no canal atual ou informado. |  |
| `$editThread[thread;opções]` | Edita nome, arquivamento, bloqueio, duração, slowmode e tags; exige ManageChannels. |  |
| `$editThreadDefaults[canal;opções]` | Define autoArchiveDuration e slowmode padrão, null limpa; exige ManageChannels de autor e bot. |  |
| `$editThreadSelf[thread;opções]` | Edita apenas a associação do bot: flags, muted e muteConfig. Exige ViewChannel de autor e bot. |  |
| `$forumPost[canal;título;conteúdo;tags?]` | Cria post em fórum/mídia; tags separadas por vírgula. |  |
| `$joinThread[thread]` | Faz o bot entrar na thread. |  |
| `$leaveThread[thread]` | Faz o bot sair da thread. |  |
| `$lockThread[thread;bloquear]` | Bloqueia ou desbloqueia thread com true/false e ManageChannels de autor e bot. |  |
| `$removeThreadMember[thread;usuário]` | Adiciona ou remove um membro da thread. |  |
| `$searchThreads[canal;nome?;limite?;offset?]` | Busca threads; retorna threads, total, hasMore, indexing e retryAfter. |  |
| `$threadInfo[propriedade;thread]` | Lê campo público da thread no servidor atual; associações e tags são JSON. |  |
| `$threadMember[thread;usuário?]` | Busca um membro da thread com flags e estado de mute; usuário padrão é o autor. |  |
| `$threadMembers[thread;limite?;após?]` | Lista membros da thread com limite de 1 a 100 e cursor por usuário. |  |
| `$unarchiveThread[thread]` | Desarquiva thread. |  |

## users

| Função | Descrição | Aliases |
|---|---|---|
| `$applyForDiscovery[opções]` | Envia candidatura à descoberta; description, primaryCategoryId, keywords e primaryLanguage. Exige ManageGuild de autor e bot. |  |
| `$auditLogs[limite?]` | Logs de auditoria do servidor atual; padrão 50, máximo 100. |  |
| `$avatar[id;tamanho?]` | URL do avatar; tamanho de 16 a 4096; vazio se ausente. |  |
| `$banInfo[propriedade;usuário]` | Busca banimento no servidor atual com BanMembers de autor e bot; vazio quando ausente. |  |
| `$bans[limite?]` | Banimentos do servidor atual; padrão 50, máximo 1000. |  |
| `$botNickname[apelido]` | Define o apelido local do bot. Vazio remove. Exige ManageNicknames do autor e ChangeNickname do bot. |  |
| `$channelCounts[canal?;timeout?]` | Solicita contagens ao vivo do canal ao gateway, aguardando o evento correspondente. |  |
| `$deleteMyMessages` | Pede a exclusão de todas as mensagens do bot no servidor atual, sem credenciais sudo; exige dono do bot e ManageMessages de autor e bot. |  |
| `$discoveryStatus` | Consulta candidatura, elegibilidade e mínimo de membros; exige ManageGuild de autor e bot. |  |
| `$displayName[id]` | Nome de exibição do usuário; vazio se não existir. |  |
| `$editDiscoveryApplication[opções]` | Edita candidatura à descoberta com validação completa e ManageGuild de autor e bot. |  |
| `$editGuild[opções]` | Edita nome, ícone, banner, canal de sistema/AFK e timeout AFK; exige ManageGuild de autor e bot. |  |
| `$editMember[usuário;opções]` | Edita apelido e/ou cargos em uma chamada com motivo obrigatório; valida permissões, hierarquia e cargos de todo o lote. |  |
| `$guild[propriedade?]` | Servidor atual, ou uma propriedade própria. |  |
| `$guildBanner[tamanho?]` | URL do banner do servidor atual; vazio se ausente. |  |
| `$guildCounts[timeout?]` | Solicita contagens ao vivo de membros e online ao gateway; timeout em milissegundos. |  |
| `$guildFeatures` | Retorna as features do servidor atual como array; exige suporte do recurso. |  |
| `$guildIcon[tamanho?]` | URL do ícone do servidor atual; vazio se ausente. |  |
| `$guildMe[propriedade?]` | Busca o membro do bot no servidor atual; campo opcional segue whitelist de membro, sem cache nativo. |  |
| `$leaveGuild` | Remove o bot do servidor atual; somente o dono do servidor pode executar. |  |
| `$member[id;propriedade?]` | Membro do servidor atual, ou propriedade; vazio se não existir. |  |
| `$memberCount` | Total de membros do servidor atual. |  |
| `$members[limite?]` | Membros do servidor atual; padrão 50, máximo 1000. |  |
| `$nickname[usuário;apelido;motivo]` | Altera apelido com permissões e hierarquia; vazio remove. Retorna o membro. |  |
| `$searchMembers[nome;limite?;offset?]` | Busca membros por nome; retorna members, total, hasMore e indexing. |  |
| `$selfGuilds[contagens?]` | Lista servidores do bot, opcionalmente com contagens; somente donos do bot. |  |
| `$selfLeaveGuild` | Remove o bot do servidor atual sem credenciais sudo; exige dono do bot e do servidor. |  |
| `$selfUser` | Busca dados normalizados do usuário autenticado; somente donos do bot. |  |
| `$setActivity[atividade;tipo?]` | Define a atividade com status online. |  |
| `$setPresence[status;atividade?;tipo?]` | Define presença: status e atividade opcional (playing por padrão). |  |
| `$setStatus[status]` | Define o status da presença; limpa a atividade. |  |
| `$transferOwnership[usuário;confirmação]` | Transfere propriedade com confirmação TRANSFERIR; autor e bot devem ser donos, destino deve ser membro humano. |  |
| `$user[id;propriedade?]` | Usuário por ID, ou uma propriedade própria; vazio se não existir. |  |
| `$userBanner[id;tamanho?]` | URL do banner do usuário; tamanho de 16 a 4096; vazio se ausente. |  |
| `$userCreated[id]` | Criação da conta em milissegundos; vazio se não existir. |  |
| `$userProfile[usuário]` | Busca usuário, perfil global e perfil/membro do servidor atual quando disponível. |  |
| `$withdrawDiscoveryApplication` | Retira candidatura do servidor atual; exige ManageGuild de autor e bot. |  |

## values

| Função | Descrição | Aliases |
|---|---|---|
| `$and[a;b;...]` | E lógico com avaliação curta. |  |
| `$eq[a;b]` | Compara igualdade textual. |  |
| `$join[separador;valor;...]` | Junta valores. |  |
| `$length[texto]` | Transformação de texto. |  |
| `$lowercase[texto]` | Transformação de texto. |  |
| `$math[a;operador;b]` | Calcula +, -, *, / ou % sem eval. |  |
| `$ne[a;b]` | Compara diferença textual. |  |
| `$not[valor]` | Inverte condição. |  |
| `$or[a;b;...]` | OU lógico com avaliação curta. |  |
| `$prop[objeto;propriedade]` | Obtém uma propriedade própria de objeto. |  |
| `$random[mínimo;máximo]` | Inteiro aleatório com ambos os limites inclusivos. |  |
| `$replace[texto;busca;substituição]` | Substitui todas as ocorrências literais. |  |
| `$timestamp` | Timestamp Unix em milissegundos. |  |
| `$trim[texto]` | Transformação de texto. |  |
| `$uppercase[texto]` | Transformação de texto. |  |

## voice

| Função | Descrição | Aliases |
|---|---|---|
| `$botVoiceChannel` | Retorna o canal da conexão do bot ou texto vazio. |  |
| `$botVoiceState[selfMute?;selfDeaf?]` | Atualiza mute/deaf do bot; exige mesmo canal do bot ou MoveMembers. |  |
| `$entranceSound[canal]` | Toca o som de entrada do bot. Autor e bot precisam estar no canal de voz. |  |
| `$soundboard[padrão?]` | Lista os sons do servidor. Use true para sons padrão. |  |
| `$soundCreate[nome;dataURI;volume?]` | Cria um som MP3 ou OGG. Volume entre 0 e 1. |  |
| `$soundDelete[som]` | Remove um som do servidor. |  |
| `$soundEdit[som;nome;volume?]` | Atualiza o nome e o volume do som. |  |
| `$soundInfo[som]` | Consulta um som do servidor. |  |
| `$soundSend[canal;som;servidorOrigem?]` | Toca um som no canal de voz conectado. |  |
| `$soundSource[servidor;som]` | Consulta o perfil público do servidor de origem de um som. |  |
| `$stageEnd[canal;desconectar?]` | Encerra o palco. Desconectar todos exige MoveMembers. |  |
| `$stageInfo[canal]` | Consulta o palco ativo do canal. |  |
| `$stageRequest[canal;ativo]` | Levanta ou baixa a mão do bot no palco. |  |
| `$stageRole[usuário?]` | Retorna o papel no palco. O usuário padrão é o bot. |  |
| `$stages` | Lista os palcos visíveis em cache. |  |
| `$stageSpeaker[canal;ativo;usuário?]` | Convida a falar ou move para a audiência. O alvo padrão é o bot. |  |
| `$stageStart[canal;tópico;notificar?]` | Inicia o palco. Notificar exige MentionEveryone. |  |
| `$stageTopic[canal;tópico]` | Muda o tópico do palco. |  |
| `$voiceChannelOf[usuário?]` | Consulta voz do usuário no servidor; não expõe sessão autenticada. |  |
| `$voiceJoin[canal?;papel?]` | Conecta por voz. Para palco, use audience ou speaker. |  |
| `$voiceLeave[canal?]` | Sai da voz; exige mesmo canal do bot ou MoveMembers, inclusive sem conexão. |  |
| `$voiceMembers[canal?]` | Lista até 100 participantes; padrão: canal de voz do autor. |  |
| `$voiceParticipantID[identidade]` | Extrai o ID de usuário de uma identidade de voz direta ou retransmitida. |  |
| `$voiceState[usuário?]` | Consulta voz do usuário no servidor; não expõe sessão autenticada. |  |
| `$voiceStates` | Lista até 100 estados de voz do servidor, sem sessões. |  |
| `$voiceStatus` | Retorna conexão, canal, servidor, reprodução e volume; não expõe endpoint/token. |  |
| `$voiceStop` | Para áudio e vídeo; exige mesmo canal do bot ou MoveMembers. |  |
| `$voiceVolume[volume?]` | Lê ou define volume inteiro de 0 a 200; exige mesmo canal do bot ou MoveMembers. |  |

## webhooks

| Função | Descrição | Aliases |
|---|---|---|
| `$createWebhook[canal;nome]` | Cria webhook no canal e retorna os dados públicos sem o token. |  |
| `$deleteWebhook[id;token?]` | Apaga webhook do servidor atual com ManageWebhooks; token não contorna autorização. |  |
| `$deleteWebhookMessage[webhook;mensagem;thread?]` | Apaga uma mensagem do webhook com ManageWebhooks de autor e bot, sem passar o token no script. |  |
| `$editWebhook[id;nome;token?]` | Renomeia webhook do servidor atual com ManageWebhooks; sem token usa a autenticação do bot. |  |
| `$editWebhookMessage[webhook;mensagem;texto;thread?]` | Edita até 2000 caracteres de uma mensagem do webhook, sem menções automáticas; exige ManageWebhooks de autor e bot. |  |
| `$fetchWebhookMessage[webhook;mensagem;thread?]` | Busca uma mensagem do webhook com ManageWebhooks de autor e bot; o script não recebe o token. |  |
| `$guildWebhooks` | Lista webhooks do servidor sem tokens. Exige ManageWebhooks do autor e do bot. |  |
| `$sendWebhook[id;token;texto]` | Envia via webhook do servidor atual com ManageWebhooks do autor e bot; token não contorna autorização. |  |
| `$webhookCallback[webhook;serviço;objeto;evento?;entrega?]` | Envia um objeto github, slack, instatus ou libredesk. Somente donos do bot. Evento e entrega são do GitHub. |  |
| `$webhookInfo[propriedade;id]` | Lê webhook do servidor atual com ManageWebhooks de autor e bot; nunca expõe token. |  |
| `$webhookProfile[webhook]` | Consulta o perfil de entrega pelo token interno sem retornar o segredo. Exige ManageWebhooks dos dois atores. |  |
| `$webhooks[canal?]` | Lista webhooks sem tokens. Usa o canal atual por padrão. |  |
