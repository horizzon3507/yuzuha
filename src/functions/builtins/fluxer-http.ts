import type { SelfRoleSection } from '../../domain/self-roles.js';
import { channelID } from '../../domain/values.js';
import { GuardError, YuzuhaError } from '../../shared/errors.js';
import type { FunctionCall } from '../runtime/types.js';
import { defineFunctions } from './definition.js';
import { publicWebhook } from './native-webhooks.js';
import { integer, invalid, operator } from './resource-operations.js';

function required<T>(method: T | undefined): T {
  if (!method) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Operação indisponível neste adaptador.');
  return method;
}

async function country(c: FunctionCall) {
  const value = c.count ? (await c.text(0)).trim().toUpperCase() : '';
  if (value && !/^[A-Z]{2}$/.test(value)) invalid('Informe o código do país com duas letras.');
  return value || undefined;
}

export const fluxerHttpFunctions = defineFunctions(fn => {
  fn('sharedPrivateChannelIDs', 'channels', 0, 0, '', 'Lista IDs de conversas privadas em comum com o bot. Só donos do bot em uma DM individual.', async c => {
    operator(c);
    const { channels } = c.ctx.resources;
    if (c.ctx.guildID) throw new GuardError('Use uma conversa privada individual.');
    const current = await c.wait(channels.get(c.ctx.channelID));
    if (current.id !== c.ctx.channelID || current.type !== 1 || current.guildID !== null
      || !current.recipientIDs?.includes(c.ctx.authorID)) throw new GuardError('Use uma conversa privada individual.');
    return c.wait(required(channels.sharedPrivateIDs).call(channels, c.ctx.authorID, c.ctx.signal));
  });
  fn('pinPrivateChannel', 'channels', 1, 1, '[fixar]', 'Fixa (true) ou desafixa (false) a conversa privada atual. Somente donos do bot que participam da conversa.', async c => {
    operator(c);
    const { channels } = c.ctx.resources, flag = await c.text(0);
    if (flag !== 'true' && flag !== 'false') invalid('Use true ou false.');
    await c.wait(required(channels.pinPrivate).call(channels, c.ctx.channelID, flag === 'true', c.ctx.signal));
    return '';
  });
  fn('deleteMyChannelMessages', 'messages', 0, 0, '', 'Pede exclusão de todas as mensagens do bot no canal atual e suas threads. Somente donos do bot. Autor e bot precisam de ManageMessages e SendMessages.', async c => {
    operator(c);
    c.ctx.requireGuild();
    await c.wait(c.ctx.requirePermission('ManageMessages', false, undefined, c.ctx.channelID));
    await c.wait(c.ctx.requirePermission('ManageMessages', true, undefined, c.ctx.channelID));
    await c.wait(c.ctx.resources.messages.bulkDeleteOwn(c.ctx.channelID));
    return '';
  });
  fn('botNickname', 'users', 1, 1, '[apelido]', 'Define o apelido local do bot. Vazio remove. Exige ManageNicknames do autor e ChangeNickname do bot.', async c => {
    const { self } = c.ctx.resources;
    await c.wait(required(self.nickname).call(self, c.ctx.requireGuild(), await c.text(0) || null, c.ctx.signal));
    return '';
  });
  fn('botRole', 'roles', 2, 2, '[cargo;adicionar]', 'Adiciona (true) ou remove (false) um cargo do bot. Exige ManageRoles dos dois e hierarquia.', async c => {
    const { self } = c.ctx.resources;
    const id = await c.text(0), add = await c.text(1);
    if (add !== 'true' && add !== 'false') invalid('Use true ou false.');
    await c.wait(required(self.role).call(self, c.ctx.requireGuild(), id, add === 'true', c.ctx.signal));
    return '';
  });
  fn('replaceSelfAssignableRoles', 'roles', 1, 1, '[seções]', 'Substitui todas as seções de cargos selecionáveis. Lista vazia apaga todas. Somente o dono do servidor.', async c => {
    const { roles } = c.ctx.resources;
    const sections = await c.arg(0);
    if (!Array.isArray(sections)) invalid('Informe uma lista de seções.');
    await c.wait(required(roles.replaceSelfAssignable).call(roles, c.ctx.requireGuild(), sections as SelfRoleSection[], c.ctx.signal));
    return '';
  });
  fn('channelInvites', 'invites', 0, 1, '[canal?]', 'Lista convites do canal. Exige ManageChannels do autor e do bot.', async c => {
    const { invites } = c.ctx.resources;
    const id = c.count ? channelID(await c.text(0)) : c.ctx.channelID;
    return c.wait(required(invites.listChannel).call(invites, id));
  });
  fn('webhookProfile', 'webhooks', 1, 1, '[webhook]', 'Consulta o perfil de entrega pelo token interno sem retornar o segredo. Exige ManageWebhooks dos dois atores.', async c => {
    const { webhooks } = c.ctx.resources;
    const id = await c.text(0);
    if (!/^[1-9]\d{0,18}$/.test(id)) invalid('ID de webhook inválido.');
    return publicWebhook(await c.wait(required(webhooks.profile).call(webhooks, id, c.ctx.signal)));
  });
  fn('webhookCallback', 'webhooks', 3, 5, '[webhook;serviço;objeto;evento?;entrega?]', 'Envia um objeto github, slack, instatus ou libredesk. Somente donos do bot. Evento e entrega são do GitHub.', async c => {
    operator(c);
    const { webhooks } = c.ctx.resources;
    const id = await c.text(0), service = await c.text(1), body = await c.arg(2);
    if (!/^[1-9]\d{0,18}$/.test(id) || !body || typeof body !== 'object' || Array.isArray(body)
      || service !== 'github' && service !== 'slack' && service !== 'instatus' && service !== 'libredesk') invalid('Integração inválida.');
    await c.wait(required(webhooks.callback).call(webhooks, id, { service, body: body as Record<string, unknown>,
      event: c.count > 3 ? await c.text(3) : undefined, delivery: c.count > 4 ? await c.text(4) : undefined }, c.ctx.signal));
    return '';
  });
  fn('guildWebhooks', 'webhooks', 0, 0, '', 'Lista webhooks do servidor sem tokens. Exige ManageWebhooks do autor e do bot.', async c => {
    const { webhooks } = c.ctx.resources;
    return (await c.wait(required(webhooks.listGuild).call(webhooks, c.ctx.requireGuild()))).map(publicWebhook);
  });
  fn('entranceSound', 'voice', 1, 1, '[canal]', 'Toca o som de entrada do bot. Autor e bot precisam estar no canal de voz.', async c => {
    const guild = c.ctx.requireGuild(), id = channelID(await c.text(0));
    const { voiceStates, transport, authorID } = c.ctx;
    if (voiceStates.userChannel(guild, authorID) !== id || voiceStates.userChannel(guild, transport.botID) !== id) {
      throw new GuardError('Autor e bot precisam estar no canal de voz.');
    }
    const soundboard = required(c.ctx.resources.soundboard);
    await c.wait(required(soundboard.entrance).call(soundboard, id, c.ctx.signal));
    return '';
  });
  fn('publicApplication', 'instance', 1, 1, '[aplicação]', 'Lê o perfil público da aplicação sem credenciais ou URLs de redirecionamento.', async c => {
    const { instance } = c.ctx.resources, id = (await c.text(0)).trim();
    if (!/^[1-9]\d{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) invalid('ID de aplicação inválido.');
    const app = await c.wait(required(instance.publicApplication).call(instance, id, c.ctx.signal));
    if (app.id !== id) throw new GuardError('Aplicação incorreta.');
    return { id, name: app.name, icon: app.icon, description: app.description, botPublic: app.botPublic, botID: app.botID };
  });
  fn('usernameTagAvailable', 'instance', 2, 2, '[nome;tag]', 'Informa se o nome e a tag estão disponíveis. Somente donos do bot.', async c => {
    operator(c);
    const { instance } = c.ctx.resources, username = await c.text(0), tag = await c.text(1);
    if (!username.trim() || username.length > 32 || /[\x00-\x1F]/.test(username) || !/^\d{1,4}$/.test(tag)) invalid('Nome ou tag inválidos.');
    return c.wait(required(instance.usernameTagAvailable).call(instance, username, tag, c.ctx.signal));
  });
  fn('operatorPassRelease', 'instance', 0, 0, '', 'Retorna a última edição pública do Operator Pass ou vazio.', async c => {
    const { instance } = c.ctx.resources;
    const data = await c.wait(required(instance.operatorPassRelease).call(instance, c.ctx.signal));
    return data ? { year: data.year, tag: data.tag, releasedAt: data.releasedAt, names: [...data.names] } : '';
  });
  fn('operatorPassState', 'instance', 0, 1, '[país?]', 'Consulta fase, moeda, preço em unidades menores e limite do Operator Pass.', async c => {
    const { instance } = c.ctx.resources;
    const { phase, currency, priceMinor, maxQuantity, now } =
      await c.wait(required(instance.operatorPassState).call(instance, await country(c), c.ctx.signal));
    return { phase, currency, priceMinor, maxQuantity, now };
  });
  fn('operatorPassWall', 'instance', 0, 2, '[limite?;offset?]', 'Lista até 100 operadores do mural público. O limite padrão é 25.', async c => {
    const { instance } = c.ctx.resources;
    const limit = c.count ? integer(await c.text(0), 1, 100) : 25;
    const offset = c.count > 1 ? integer(await c.text(1), 0, Number.MAX_SAFE_INTEGER - limit) : 0;
    const { version, operators } = await c.wait(required(instance.operatorPassWall).call(instance, c.ctx.signal));
    return { version, total: operators.length, operators: operators.slice(offset, offset + limit)
      .map(({ id, name, tier, avatarURL }) => ({ id, name, tier, avatarURL })) };
  });
  fn('premiumPrices', 'instance', 0, 2, '[país?;distribuição?]', 'Consulta moeda, IDs e preços mensais e anuais em unidades menores.', async c => {
    const { instance } = c.ctx.resources;
    const code = await country(c), distribution = c.count > 1 ? await c.text(1) : undefined;
    if (distribution && !/^[A-Za-z0-9_.-]{1,64}$/.test(distribution)) invalid('Distribuição inválida.');
    const { currency, monthly, yearly, monthlyMinor, yearlyMinor } =
      await c.wait(required(instance.premiumPrices).call(instance, code, distribution, c.ctx.signal));
    return { currency, monthly, yearly, monthlyMinor, yearlyMinor };
  });
  fn('reportFlow', 'instance', 1, 3, '[alvo;interface?;idioma?]', 'Consulta as opções para denunciar message, user ou guild. Aceita in_app ou dsa. Não envia denúncia.', async c => {
    const { instance } = c.ctx.resources;
    const target = await c.text(0), surface = c.count > 1 ? await c.text(1) : 'in_app';
    const locale = c.count > 2 ? await c.text(2) : undefined;
    if (target !== 'user' && target !== 'guild' && target !== 'message') invalid('Alvo inválido.');
    if (surface !== 'in_app' && surface !== 'dsa') invalid('Interface inválida.');
    if (locale !== undefined && !/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$/.test(locale)) invalid('Idioma inválido.');
    const { locale: language, startScreenID, guidelinesURL, screens } =
      await c.wait(required(instance.reportFlow).call(instance, target, surface, locale, c.ctx.signal));
    return { locale: language, startScreenID, guidelinesURL, screens: screens.map(({ id, title, options }) =>
      ({ id, title, options: options.map(({ id, label }) => ({ id, label })) })) };
  });
});
