import { stageVoiceRole } from '@fluxerjs/types';
import { channelID, userID, voiceParticipantID } from '../../domain/values.js';
import { AuthorizationService } from '../../services/authorization.js';
import { GuardError, YuzuhaError } from '../../shared/errors.js';
import type { ForumTagChange } from '../../ports/resources/channels.js';
import type { FunctionCall } from '../runtime/types.js';
import { defineFunctions } from './definition.js';
import { integer } from './language/common.js';

function resource<K extends 'stages' | 'polls' | 'soundboard'>(c: FunctionCall, name: K) {
  const port = c.ctx.resources[name];
  if (!port) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Recurso indisponível: ' + name);
  return port;
}

function changeTag(c: FunctionCall, channel: string, change: ForumTagChange) {
  const { channels } = c.ctx.resources;
  if (!channels.changeForumTag) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Tags de fórum indisponíveis.');
  return c.wait(channels.changeForumTag(channel, change, c.ctx.signal));
}

function id(raw: string) {
  if (!/^\d+$/.test(raw.trim())) throw new GuardError('Informe um ID numérico.', 'INVALID_ARGUMENT');
  return raw.trim();
}

function boolean(raw: string) {
  if (raw !== 'true' && raw !== 'false') throw new GuardError('Use true ou false.', 'INVALID_ARGUMENT');
  return raw === 'true';
}

export const communityFunctions = defineFunctions(fn => {
  fn('roleMemberCounts', 'roles', 0, 0, '', 'Conta membros por cargo sem @everyone. Exige ManageRoles de autor e bot.', c => {
    const { roles } = c.ctx.resources;
    if (!roles.memberCounts) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Contagem por cargo indisponível.');
    return c.wait(roles.memberCounts(c.ctx.requireGuild(), c.ctx.signal));
  });
  fn('createForumTag', 'channels', 2, 3, '[canal;nome;moderada?]', 'Cria uma tag e retorna as tags atuais do fórum ou canal de mídia.', async c => {
    const channel = channelID(await c.text(0)), name = await c.text(1);
    return changeTag(c, channel, { action: 'create', tag: { name, moderated: c.count > 2 && boolean(await c.text(2)) } });
  });
  fn('editForumTag', 'channels', 3, 4, '[canal;tag;nome;moderada?]', 'Altera uma tag e retorna as tags atuais do canal.', async c => {
    const channel = channelID(await c.text(0)), tagID = id(await c.text(1)), name = await c.text(2);
    return changeTag(c, channel, { action: 'edit', id: tagID, tag: { name, moderated: c.count > 3 ? boolean(await c.text(3)) : undefined } });
  });
  fn('deleteForumTag', 'channels', 2, 2, '[canal;tag]', 'Remove uma tag e retorna as tags restantes do canal.', async c =>
    changeTag(c, channelID(await c.text(0)), { action: 'delete', id: id(await c.text(1)) }));
  fn('stageInfo', 'voice', 1, 1, '[canal]', 'Consulta o palco ativo do canal.', async c =>
    c.wait(resource(c, 'stages').get(channelID(await c.text(0)))));
  fn('stages', 'voice', 0, 0, '', 'Lista os palcos visíveis em cache.', c =>
    c.wait(resource(c, 'stages').list(c.ctx.requireGuild())));
  fn('stageStart', 'voice', 2, 3, '[canal;tópico;notificar?]', 'Inicia o palco. Notificar exige MentionEveryone.', async c =>
    c.wait(resource(c, 'stages').create(channelID(await c.text(0)), await c.text(1), c.count > 2 && boolean(await c.text(2)))));
  fn('stageTopic', 'voice', 2, 2, '[canal;tópico]', 'Muda o tópico do palco.', async c =>
    c.wait(resource(c, 'stages').edit(channelID(await c.text(0)), await c.text(1))));
  fn('stageEnd', 'voice', 1, 2, '[canal;desconectar?]', 'Encerra o palco. Desconectar todos exige MoveMembers.', async c => {
    await c.wait(resource(c, 'stages').end(channelID(await c.text(0)), c.count > 1 && boolean(await c.text(1))));
    return '';
  });
  fn('stageSpeaker', 'voice', 2, 3, '[canal;ativo;usuário?]', 'Convida a falar ou move para a audiência. O alvo padrão é o bot.', async c => {
    await c.wait(resource(c, 'stages').suppress(channelID(await c.text(0)), !boolean(await c.text(1)),
      c.count > 2 ? userID(await c.text(2)) : undefined));
    return '';
  });
  fn('stageRequest', 'voice', 2, 2, '[canal;ativo]', 'Levanta ou baixa a mão do bot no palco.', async c => {
    await c.wait(resource(c, 'stages').requestToSpeak(channelID(await c.text(0)), boolean(await c.text(1))));
    return '';
  });
  fn('stageRole', 'voice', 0, 1, '[usuário?]', 'Retorna o papel no palco. O usuário padrão é o bot.', async c => {
    const state = c.ctx.voiceStates.get(c.ctx.requireGuild(), c.count ? userID(await c.text(0)) : c.ctx.transport.botID);
    if (!state) return '';
    const channel = await c.wait(c.ctx.resources.channels.get(state.channelID));
    if (channel.guildID !== state.guildID || channel.type !== 13) return '';
    const auth = new AuthorizationService(c.ctx.transport, { guildID: state.guildID, authorID: c.ctx.authorID });
    await c.wait(auth.requireBothPermissions('ViewChannel', state.channelID));
    return stageVoiceRole({ suppress: state.suppress,
      request_to_speak_timestamp: state.requestToSpeakTimestamp === null ? null : String(state.requestToSpeakTimestamp) });
  });
  fn('voiceParticipantID', 'voice', 1, 1, '[identidade]', 'Extrai o ID de usuário de uma identidade de voz direta ou retransmitida.', async c => {
    return voiceParticipantID(await c.text(0)) ?? '';
  });
  fn('createPoll', 'messages', 2, 5, '[pergunta;opções;horas?;múltipla?;anônima?]', 'Cria enquete no canal atual com opções de $array. Retorna o ID da mensagem.', async c => {
    const question = await c.text(0), answers = await c.arg(1);
    if (!Array.isArray(answers) || answers.some(item => typeof item !== 'string')) {
      throw new GuardError('Use uma lista de textos para as opções.', 'INVALID_ARGUMENT');
    }
    return c.wait(resource(c, 'polls').create(c.ctx.channelID, { question, answers,
      hours: c.count > 2 ? integer(await c.text(2)) : 24, multiple: c.count > 3 && boolean(await c.text(3)),
      anonymous: c.count > 4 && boolean(await c.text(4)) }, c.ctx.signal));
  });
  fn('pollInfo', 'messages', 1, 1, '[mensagem]', 'Consulta a enquete e os resultados públicos da mensagem. Retorna vazio se não houver enquete.', async c =>
    (await c.wait(resource(c, 'polls').get(c.ctx.channelID, id(await c.text(0)), c.ctx.signal))) ?? '');
  fn('pollVoters', 'messages', 2, 4, '[mensagem;resposta;limite?;após?]', 'Lista IDs de votantes de enquete pública com resultados visíveis.', async c =>
    c.wait(resource(c, 'polls').voters(c.ctx.channelID, id(await c.text(0)), integer(await c.text(1)),
      c.count > 2 ? integer(await c.text(2)) : 25, c.count > 3 ? id(await c.text(3)) : undefined, c.ctx.signal)));
  fn('endPoll', 'messages', 1, 1, '[mensagem]', 'Encerra uma enquete do bot no canal atual. Exige ManageMessages do autor.', async c => {
    await c.wait(resource(c, 'polls').end(c.ctx.channelID, id(await c.text(0)), c.ctx.signal));
    return '';
  });
  fn('soundboard', 'voice', 0, 1, '[padrão?]', 'Lista os sons do servidor. Use true para sons padrão.', async c =>
    c.wait(resource(c, 'soundboard').list(c.count && boolean(await c.text(0)) ? undefined : c.ctx.requireGuild())));
  fn('soundSource', 'voice', 2, 2, '[servidor;som]', 'Consulta o perfil público do servidor de origem de um som.', async c => {
    const sounds = resource(c, 'soundboard');
    if (!sounds.source) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Consulta de origem indisponível.');
    return c.wait(sounds.source(id(await c.text(0)), id(await c.text(1)), c.ctx.signal));
  });
  fn('soundInfo', 'voice', 1, 1, '[som]', 'Consulta um som do servidor.', async c =>
    c.wait(resource(c, 'soundboard').get(c.ctx.requireGuild(), id(await c.text(0)))));
  fn('soundCreate', 'voice', 2, 3, '[nome;dataURI;volume?]', 'Cria um som MP3 ou OGG. Volume entre 0 e 1.', async c => {
    const name = await c.text(0), data = await c.text(1);
    return c.wait(resource(c, 'soundboard').create(c.ctx.requireGuild(), data, { name,
      volume: c.count > 2 ? Number(await c.text(2)) : undefined }));
  });
  fn('soundEdit', 'voice', 2, 3, '[som;nome;volume?]', 'Atualiza o nome e o volume do som.', async c =>
    c.wait(resource(c, 'soundboard').edit(c.ctx.requireGuild(), id(await c.text(0)), { name: await c.text(1),
      volume: c.count > 2 ? Number(await c.text(2)) : undefined })));
  fn('soundDelete', 'voice', 1, 1, '[som]', 'Remove um som do servidor.', async c => {
    await c.wait(resource(c, 'soundboard').delete(c.ctx.requireGuild(), id(await c.text(0))));
    return '';
  });
  fn('soundSend', 'voice', 2, 3, '[canal;som;servidorOrigem?]', 'Toca um som no canal de voz conectado.', async c => {
    const channel = channelID(await c.text(0));
    if (c.ctx.voiceStates.userChannel(c.ctx.requireGuild(), c.ctx.authorID) !== channel) {
      throw new GuardError('Entre no canal de voz para usar o painel de sons.');
    }
    await c.wait(resource(c, 'soundboard').send(channel, id(await c.text(1)), c.count > 2 ? id(await c.text(2)) : undefined));
    return '';
  });
});
