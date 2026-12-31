import { roleID, selfRoleSections } from '../domain/self-roles.js';
import { authorizeCommunity } from './community-authorization.js';
import type { ModerationMember } from '../domain/moderation.js';
import { isAbove } from '../domain/moderation.js';
import { auditLogQueryInput } from '../domain/audit-log.js';
import type { AuditLogQueryInput } from '../domain/audit-log.js';
import { normalizeWebhookEditInput, normalizeWebhookMessageOptions } from '../domain/webhooks.js';
import { hasPermission, permission } from '../domain/permissions.js';
import { emojiBatch, stickerBatch } from '../domain/resource-batches.js';
import { discoveryInput, memberEditInput, positionBatch } from '../domain/entity-operations.js';
import type { MemberEditInput } from '../ports/resources/users.js';
import type { ChannelInfo } from '../ports/resources/channels.js';
import type { Resources } from '../ports/resources.js';
import type { RoleInfo } from '../ports/resources/roles.js';
import type { ThreadDefaultsInput, ThreadSelfEditInput } from '../ports/resources/threads.js';
import type { Transport } from '../ports/transport.js';
import { GuardError, YuzuhaError } from '../shared/errors.js';
import { AuthorizationService, MemberMemo, requireGuild } from './authorization.js';
import type { ActorScope } from './authorization.js';
import { defaultTranslator } from '../domain/i18n.js';
import type { MessageTranslator } from '../domain/i18n.js';

export function bindAuthorizedResources(
  source: Resources,
  transport: Transport,
  scope: ActorScope,
  sharedMemo?: MemberMemo,
  t: MessageTranslator = defaultTranslator,
): Resources {
  const createGuards = (memo: MemberMemo) => {
    const authorization = new AuthorizationService(transport, scope, memo, t);
    const guild = (id: string) => {
      if (id !== requireGuild(scope.guildID, t)) throw new GuardError('O recurso deve pertencer ao servidor atual.', 'GENERIC');
      return id;
    };
    const allowed = async (name: string, channelID?: string) => {
      await authorization.requireBothPermissions(name, channelID);
    };
    const actors = async (): Promise<[ModerationMember, ModerationMember]> => Promise.all([
      memo.get(requireGuild(scope.guildID, t), scope.authorID),
      memo.get(requireGuild(scope.guildID, t), transport.botID),
    ]);
    const permissions = async (names: string[] | undefined, channelID?: string) => {
      for (const name of names ?? []) {
        permission(name);
        await allowed(name, channelID);
      }
    };
    const roleHierarchy = async (role: RoleInfo, everyone = false) => {
      if (role.managed !== false || (!everyone && role.id === scope.guildID)) {
        throw new GuardError('Cargos gerenciados e @everyone não podem ser alterados por esta operação.', 'HIERARCHY');
      }
      if (everyone && role.id === scope.guildID) return;
      const [author, bot] = await actors();
      const target = { id: role.id, owner: false, rank: role.position, topRoleID: role.id, permissions: 0n };
      if ((!author.owner && !isAbove(author, target)) || !isAbove(bot, target)) {
        throw new GuardError('O cargo deve estar abaixo dos cargos do autor e do bot.', 'HIERARCHY');
      }
    };
    const memberHierarchy = async (id: string) => {
      const [author, bot, target] = await Promise.all([
        memo.get(requireGuild(scope.guildID, t), scope.authorID),
        memo.get(requireGuild(scope.guildID, t), transport.botID),
        transport.member(requireGuild(scope.guildID, t), id),
      ]);
      if (target.owner || (id !== author.id && !author.owner && !isAbove(author, target))
        || (id !== bot.id && !isAbove(bot, target))) {
        throw new GuardError('O membro deve estar abaixo dos cargos do autor e do bot.', 'HIERARCHY');
      }
    };
    const role = async (guildID: string, query: string) => {
      guild(guildID);
      await allowed('ManageRoles');
      const target = await source.roles.resolve(guildID, query);
      await roleHierarchy(target);
      return target;
    };
    const scopedChannel = async (id: string) => {
      const target = await source.channels.get(id);
      if (target.id !== id) throw new GuardError('O canal retornado não corresponde ao solicitado.', 'GENERIC');
      if (target.guildID !== null) guild(target.guildID);
      return target;
    };
    const channel = async (id: string, flag = 'ManageChannels') => {
      requireGuild(scope.guildID, t);
      const target = await scopedChannel(id);
      if (target.guildID === null) throw new GuardError('A operação exige um canal do servidor.', 'GENERIC');
      await allowed(flag, id);
      return target;
    };
    const checkDM = (target: ChannelInfo) => {
      if (target.guildID !== null || !target.recipientIDs?.includes(scope.authorID)) {
        throw new GuardError('Esta operação exige um canal de DM do qual o autor participe.', 'GENERIC');
      }
      return target;
    };
    const dm = async (id: string) => checkDM(await scopedChannel(id));
    const readable = async (id: string, flag: string) => {
      const target = await scopedChannel(id);
      if (target.guildID === null) return checkDM(target);
      await allowed(flag, id);
      return target;
    };
    const parent = async (id: string) => {
      const target = await channel(id);
      if (target.type !== 4) throw new GuardError('O canal pai deve ser uma categoria.', 'INVALID_ARGUMENT');
    };
    const webhook = async (id: string) => {
      requireGuild(scope.guildID, t);
      const target = await source.webhooks.fetch(id);
      if (target.id !== id) throw new GuardError('Webhook incorreto.', 'GENERIC');
      guild(target.guildID);
      await channel(target.channelID, 'ManageWebhooks');
      return target;
    };
    const expressions = async (guildID: string) => {
      guild(guildID);
      await allowed('ManageExpressions');
    };
    const permissionsFromRole = async (target: RoleInfo) => {
      const [author, bot] = await actors();
      const bits = BigInt(target.permissions);
      for (const actor of [author, bot]) {
        if (!hasPermission(actor.permissions, 'Administrator', actor.owner) && (bits & actor.permissions) !== bits) {
          throw new GuardError('O cargo contém permissões que o autor ou o bot não possui.', 'HIERARCHY');
        }
      }
    };
    return {
      authorization, guild, allowed, actors, permissions, roleHierarchy, memberHierarchy,
      role, channel, scopedChannel, dm, checkDM, readable, parent, webhook, expressions, permissionsFromRole,
    };
  };
  const sharedGuards = sharedMemo ? createGuards(sharedMemo) : undefined;
  const guards = () => sharedGuards ?? createGuards(new MemberMemo(transport));
  const mutate = async <T>(fn: () => Promise<T>): Promise<T> => {
    try { return await fn(); }
    finally { sharedMemo?.clear(); }
  };

  return { ...authorizeCommunity(source, transport, scope, sharedMemo), users: Object.assign(Object.create(source.users), {
    async editMember(guildID: string, userID: string, input: MemberEditInput) {
      const g = guards(); g.guild(guildID);
      const value = memberEditInput(input);
      if (value.nickname !== undefined) await g.allowed('ManageNicknames');
      if (value.roles !== undefined) await g.allowed('ManageRoles');
      await g.memberHierarchy(userID);
      if (value.roles !== undefined) {
        const current = await source.users.member(guildID, userID);
        const old = new Set(current.roles), next = new Set(value.roles);
        for (const id of new Set([...old, ...next])) {
          if (id === guildID) throw new GuardError('@everyone não pode ser definido como cargo do membro.', 'HIERARCHY');
          const role = await source.roles.resolve(guildID, id);
          if (old.has(id) === next.has(id)) continue;
          await g.roleHierarchy(role);
          if (next.has(id)) await g.permissionsFromRole(role);
        }
      }
      return mutate(() => source.users.editMember(guildID, userID, value));
    },
    async discoveryStatus(guildID: string) {
      const g = guards(); g.guild(guildID); await g.allowed('ManageGuild');
      return source.users.discoveryStatus(guildID);
    },
    async applyForDiscovery(guildID: string, input: import('../ports/resources/users.js').DiscoveryApplicationInput) {
      const g = guards(); g.guild(guildID); await g.allowed('ManageGuild');
      return source.users.applyForDiscovery(guildID, discoveryInput(input));
    },
    async editDiscoveryApplication(guildID: string, input: import('../ports/resources/users.js').DiscoveryApplicationInput) {
      const g = guards(); g.guild(guildID); await g.allowed('ManageGuild');
      return source.users.editDiscoveryApplication(guildID, discoveryInput(input));
    },
    async withdrawDiscoveryApplication(guildID: string) {
      const g = guards(); g.guild(guildID); await g.allowed('ManageGuild');
      return source.users.withdrawDiscoveryApplication(guildID);
    },
    async getBan(guildID: string, userID: string) {
      const g = guards(); g.guild(guildID); await g.allowed('BanMembers');
      return source.users.getBan(guildID, userID);
    },
    async transferOwnership(guildID: string, userID: string) {
      const g = guards();
      g.guild(guildID);
      const [author, bot] = await g.actors();
      if (!author.owner) throw new GuardError('Apenas o dono do servidor pode transferir a propriedade.', 'PERMISSION_MISSING_AUTHOR');
      if (!bot.owner) throw new GuardError('O bot precisa ser dono do servidor para transferir a propriedade.', 'PERMISSION_MISSING_BOT');
      if (userID === transport.botID) throw new GuardError('O destino não pode ser o próprio bot.', 'BOT_TARGET');
      const target = await source.users.member(guildID, userID);
      if (target.bot) throw new GuardError('A propriedade não pode ser transferida para um bot.', 'BOT_TARGET');
      return mutate(() => source.users.transferOwnership(guildID, userID));
    },
    async resolveBan(guildID: string, query: string) {
      const g = guards();
      g.guild(guildID);
      await g.allowed('BanMembers');
      return source.users.resolveBan(guildID, query);
    },
    async auditLogs(guildID: string, input?: number | AuditLogQueryInput) {
      const g = guards();
      g.guild(guildID);
      await g.allowed('ViewAuditLog');
      auditLogQueryInput(input);
      return input === undefined ? source.users.auditLogs(guildID) : source.users.auditLogs(guildID, input);
    },
  }), messages: Object.assign(Object.create(source.messages), {
    async deleteAttachment(channelID: string, messageID: string, attachmentID: string) {
      const g = guards();
      const target = await g.scopedChannel(channelID);
      if (target.guildID === null) throw new GuardError('A remoção exige um canal do servidor.', 'GENERIC');
      const message = await source.messages.fetch(channelID, messageID);
      if (message.channelID !== channelID || message.id !== messageID) throw new GuardError('Mensagem fora do canal solicitado.', 'GENERIC');
      const needAuthor = message.authorID !== scope.authorID;
      const needBot = message.authorID !== transport.botID;
      if (needAuthor && needBot) await g.authorization.requireBothPermissions('ManageMessages', channelID);
      else {
        if (needAuthor) await g.authorization.requirePermission('ManageMessages', false, undefined, channelID);
        if (needBot) await g.authorization.requirePermission('ManageMessages', true, undefined, channelID);
      }
      return source.messages.deleteAttachment(channelID, messageID, attachmentID);
    },
    async bulkDelete(channelID: string, messageIDs: string[], options?: { fallback?: 'each' }) {
      const g = guards();
      await g.channel(channelID, 'ManageMessages');
      const ids = [...new Set(messageIDs)];
      if (!ids.length) throw new GuardError('Informe ao menos uma mensagem para apagar.', 'INVALID_ARGUMENT');
      if (ids.length > 100) throw new YuzuhaError('BULK_DELETE_LIMIT', 'Exclusão em massa aceita no máximo 100 mensagens por chamada.');
      return source.messages.bulkDelete(channelID, ids, options);
    },
    purge: source.messages.purge === undefined ? undefined : async (channelID: string, input: import('../ports/resources/messages.js').PurgeInput) => {
      const g = guards();
      await g.channel(channelID, 'ManageMessages');
      return source.messages.purge!(channelID, input);
    },
    async bulkDeleteOwn(channelID: string) { const g = guards(); await g.channel(channelID, 'SendMessages'); return source.messages.bulkDeleteOwn(channelID); },
    async acknowledgePins(channelID: string) { const g = guards(); await g.readable(channelID, 'ReadMessageHistory'); return source.messages.acknowledgePins(channelID); },
    async clearReadState(channelID: string) { const g = guards(); await g.readable(channelID, 'ReadMessageHistory'); return source.messages.clearReadState(channelID); },
    async purgeDM(channelID: string) {
      const g = guards();
      const channel = await g.scopedChannel(channelID);
      if (channel.type === 999) {
        throw new GuardError('O canal de anotações pessoais só pode ser esvaziado por bot.resources.messages.purgeDM.', 'GENERIC');
      }
      g.checkDM(channel);
      return source.messages.purgeDM(channelID);
    },
  }), collectors: source.collectors,
    threads: Object.assign(Object.create(source.threads), {
    async setLocked(threadID: string, locked: boolean, reason?: string) {
      const g = guards();
      await g.channel(threadID);
      return source.threads.setLocked(threadID, locked, reason);
    },
    async editSelf(threadID: string, input: ThreadSelfEditInput) { const g = guards(); await g.channel(threadID, 'ViewChannel'); return source.threads.editSelf(threadID, input); },
    async editDefaults(parentID: string, input: ThreadDefaultsInput) { const g = guards(); await g.channel(parentID); return source.threads.editDefaults(parentID, input); },
  }), invites: {
    get: code => source.invites.get(code),
    async create(id, input) {
      const options = input && { ...input };
      const { maxAge, maxUses, temporary, unique } = options ?? {};
      if (maxAge !== undefined && (!Number.isSafeInteger(maxAge) || maxAge < 0 || maxAge > 604800)
        || maxUses !== undefined && (!Number.isSafeInteger(maxUses) || maxUses < 0 || maxUses > 100)
        || temporary !== undefined && typeof temporary !== 'boolean' || unique !== undefined && typeof unique !== 'boolean') {
        throw new GuardError('Limites do convite inválidos.', 'INVALID_ARGUMENT');
      }
      await guards().channel(id, 'CreateInstantInvite');
      return source.invites.create(id, options);
    },
    async delete(code) {
      const g = guards();
      requireGuild(scope.guildID, t);
      const invite = await source.invites.get(code);
      if (!invite.guildID) throw new GuardError('Convite sem servidor.', 'GENERIC');
      g.guild(invite.guildID);
      if (invite.channelID) await g.channel(invite.channelID, 'ManageChannels');
      else await g.allowed('ManageGuild');
      return source.invites.delete(code);
    },
    async listChannel(id) {
      const g = guards();
      await g.channel(id, 'ManageChannels');
      if (!source.invites.listChannel) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Convites de canal indisponíveis.');
      const invites = await source.invites.listChannel(id);
      return invites.filter(item => item.guildID === scope.guildID && item.channelID === id);
    },
    async list(id) {
      const g = guards(); g.guild(id);
      await g.allowed('ManageGuild');
      return (await source.invites.list(id)).filter(item => item.guildID === id);
    },
    async vanity(id) { guards().guild(id); return source.invites.vanity(id); },
    async setVanity(id, code) {
      const g = guards(); g.guild(id);
      await g.allowed('ManageGuild');
      return source.invites.setVanity(id, code);
    },
  }, gateway: source.gateway,
    instance: source.instance, self: {
      fetch: () => source.self.fetch(),
      guilds: input => source.self.guilds(input),
      leaveGuild: (...args) => source.self.leaveGuild(...args),
      deleteMyMessages: (...args) => source.self.deleteMyMessages(...args),
      async nickname(id, value, signal) {
        const g = guards(); g.guild(id);
        if (value !== null && (typeof value !== 'string' || value.length > 32)) {
          throw new GuardError('O apelido aceita até 32 caracteres.', 'INVALID_ARGUMENT');
        }
        await g.authorization.requirePermission('ManageNicknames');
        await g.authorization.requirePermission('ChangeNickname', true);
        await g.memberHierarchy(transport.botID);
        if (!source.self.nickname) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Apelido do bot indisponível.');
        return mutate(() => source.self.nickname!(id, value || null, signal));
      },
      async role(id, target, add, signal) {
        const g = guards(); g.guild(id);
        if (typeof add !== 'boolean') throw new GuardError('Use true ou false.', 'INVALID_ARGUMENT');
        const role = await g.role(id, roleID(target));
        if (role.id !== target || role.guildID && role.guildID !== id) throw new GuardError('Cargo incorreto.');
        await g.memberHierarchy(transport.botID);
        if (add) await g.permissionsFromRole(role);
        if (!source.self.role) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Cargo do bot indisponível.');
        return mutate(() => source.self.role!(id, target, add, signal));
      },
    }, cache: source.cache, expressions: {
    emoji: source.expressions.emoji.bind(source.expressions), emojis: source.expressions.emojis.bind(source.expressions),
    sticker: source.expressions.sticker.bind(source.expressions), stickers: source.expressions.stickers.bind(source.expressions),
    async createEmoji(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.createEmoji(...args);
    },
    async editEmoji(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.editEmoji(...args);
    },
    async deleteEmoji(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.deleteEmoji(...args);
    },
    async createSticker(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.createSticker(...args);
    },
    async createStickersBulk(guildID, inputs) {
      const g = guards();
      await g.expressions(guildID);
      return source.expressions.createStickersBulk(guildID, stickerBatch(inputs));
    },
    async editSticker(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.editSticker(...args);
    },
    async deleteSticker(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.deleteSticker(...args);
    },
    async cloneEmoji(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.cloneEmoji(...args);
    },
    async cloneSticker(...args) {
      const g = guards();
      await g.expressions(args[0]);
      return source.expressions.cloneSticker(...args);
    },
    async createEmojisBulk(guildID, inputs) {
      const g = guards();
      const batch = emojiBatch(inputs);
      await g.expressions(guildID);
      return source.expressions.createEmojisBulk(guildID, batch);
    },
  }, roles: {
    async replaceSelfAssignable(id, input, signal) {
      const g = guards(); g.guild(id);
      const sections = selfRoleSections(input);
      const [author] = await g.authorization.requireBothPermissions('ManageGuild');
      if (!author.owner) throw new GuardError('Somente o dono do servidor pode substituir as seções.', 'PERMISSION_MISSING_AUTHOR');
      await g.allowed('ManageRoles');
      if (!source.roles.replaceSelfAssignable) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Seções indisponíveis.');
      const roles = new Map((await source.roles.list(id)).map(role => [role.id, role]));
      for (const section of sections) {
        for (const key of section.requiredRoleIDs ?? []) if (!roles.has(key)) throw new GuardError('Pré-requisito desconhecido.');
        for (const item of section.roles) {
          const role = roles.get(item.id);
          if (!role || role.guildID && role.guildID !== id) throw new GuardError('Cargo fora do servidor.');
          await g.roleHierarchy(role);
          if (role.permissions !== '0') throw new GuardError('O cargo selecionável deve estar sem permissões de servidor.', 'HIERARCHY');
        }
      }
      return mutate(() => source.roles.replaceSelfAssignable!(id, sections, signal));
    },
    resolve: source.roles.resolve.bind(source.roles), list: source.roles.list.bind(source.roles),
    has: source.roles.has.bind(source.roles),
    memberCounts: source.roles.memberCounts && (async (guildID, signal) => {
      const g = guards();
      g.guild(guildID);
      await g.allowed('ManageRoles');
      return source.roles.memberCounts!(guildID, signal);
    }),
    async add(guildID, userID, query) {
      const g = guards();
      const target = await g.role(guildID, query);
      await g.memberHierarchy(userID);
      await g.permissionsFromRole(target);
      return mutate(() => source.roles.add(guildID, userID, target.id));
    },
    async remove(guildID, userID, query) {
      const g = guards();
      const target = await g.role(guildID, query);
      await g.memberHierarchy(userID);
      return mutate(() => source.roles.remove(guildID, userID, target.id));
    },
    async create(guildID, input) {
      const g = guards();
      g.guild(guildID);
      await g.allowed('ManageRoles');
      await g.permissions(input.permissions);
      return mutate(() => source.roles.create(guildID, input));
    },
    async edit(guildID, query, input) {
      const g = guards();
      const target = await g.role(guildID, query);
      await g.permissions(input.permissions);
      return mutate(() => source.roles.edit(guildID, target.id, input));
    },
    async delete(guildID, query, reason) {
      const g = guards();
      const target = await g.role(guildID, query);
      return mutate(() => source.roles.delete(guildID, target.id, reason));
    },
    async setRoleHoistPositions(guildID: string, updates: { id: string; position: number | null }[]) {
      const g = guards();
      g.guild(guildID);
      await g.allowed('ManageRoles');
      const batch = positionBatch(updates, true);
      for (const update of batch) await g.role(guildID, update.id);
      return mutate(() => source.roles.setRoleHoistPositions(guildID, batch));
    },
    async resetRoleHoistPositions(guildID: string) {
      const g = guards();
      g.guild(guildID);
      await g.allowed('ManageRoles');
      for (const role of await source.roles.list(guildID)) {
        if (role.hoistPosition) await g.roleHierarchy(role);
      }
      return mutate(() => source.roles.resetRoleHoistPositions(guildID));
    },
    async setRolePositions(guildID, updates) {
      const g = guards(); g.guild(guildID); await g.allowed('ManageRoles');
      const batch = positionBatch(updates);
      for (const update of batch) {
        const role = await g.role(guildID, update.id);
        await g.roleHierarchy({ ...role, position: update.position });
      }
      return mutate(() => source.roles.setRolePositions(guildID, batch));
    },
    async move(guildID, query, position) {
      const g = guards();
      const target = await g.role(guildID, query);
      if (!Number.isSafeInteger(position) || position < 1) throw new GuardError('Posição de cargo deve ser um inteiro maior que zero.', 'INVALID_ARGUMENT');
      await g.roleHierarchy({ ...target, position });
      return mutate(() => source.roles.move(guildID, target.id, position));
    },
  }, channels: {
    async sharedPrivateIDs(userID, signal) {
      if (scope.guildID || !scope.authorID || userID !== scope.authorID) throw new GuardError('Consulta restrita às próprias conversas privadas.');
      if (!source.channels.sharedPrivateIDs) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Conversas privadas indisponíveis.');
      return source.channels.sharedPrivateIDs(userID, signal);
    },
    async pinPrivate(id, pinned, signal) {
      if (scope.guildID || !scope.authorID || typeof pinned !== 'boolean') throw new GuardError('Fixação restrita a conversas privadas.');
      const dm = await guards().dm(id);
      if (dm.type !== 1 && dm.type !== 3) throw new GuardError('Canal privado inválido.');
      if (!source.channels.pinPrivate) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Fixação de conversa indisponível.');
      return source.channels.pinPrivate(id, pinned, signal);
    },
    changeForumTag: source.channels.changeForumTag && (async (id, change, signal) => {
      const input = { ...change };
      if (!['create', 'edit', 'delete'].includes(input.action)
        || (input.action !== 'create' && (typeof input.id !== 'string' || !/^\d{1,20}$/.test(input.id)))) {
        throw new GuardError('Operação ou ID de tag inválido.', 'INVALID_ARGUMENT');
      }
      if (input.action !== 'delete') {
        const { name, moderated, emojiID, emojiName } = input.tag ?? {};
        if (typeof name !== 'string' || !name.trim() || name.trim().length > 50
          || (moderated !== undefined && typeof moderated !== 'boolean')
          || (emojiID != null && (typeof emojiID !== 'string' || !/^\d{1,20}$/.test(emojiID)))
          || (emojiName != null && (typeof emojiName !== 'string' || !emojiName.trim() || emojiID != null))) {
          throw new GuardError('Nome, moderação ou emoji da tag inválido.', 'INVALID_ARGUMENT');
        }
        input.tag = { name: name.trim(), moderated, emojiID, emojiName };
      }
      const target = await guards().channel(id);
      if (![15, 16].includes(target.type)) throw new GuardError('Use um fórum ou canal de mídia.', 'INVALID_ARGUMENT');
      return source.channels.changeForumTag!(id, input, signal);
    }),
    async setChannelPositions(guildID, updates) {
      const g = guards(); g.guild(guildID); await g.allowed('ManageChannels');
      const batch = positionBatch(updates);
      for (const update of batch) await g.channel(update.id);
      return source.channels.setChannelPositions(guildID, batch);
    },
    get: source.channels.get.bind(source.channels), list: source.channels.list.bind(source.channels),
    async permissionsFor(guildID, channelID, userID) {
      const g = guards(); g.guild(guildID);
      const channel = await source.channels.get(channelID); g.guild(channel.guildID ?? '');
      return source.channels.permissionsFor(guildID, channelID, userID);
    },
    async deleteOverwrite(id, targetID, reason) {
      const g = guards(); await g.channel(id, 'ManageRoles');
      const role = (await source.roles.list(requireGuild(scope.guildID, t))).find(role => role.id === targetID);
      if (role) await g.roleHierarchy(role, true); else await g.memberHierarchy(targetID);
      return mutate(() => source.channels.deleteOverwrite(id, targetID, reason));
    },
    async create(guildID, input) {
      const g = guards();
      g.guild(guildID);
      if (input.parentID) await g.parent(input.parentID);
      else await g.allowed('ManageChannels');
      return source.channels.create(guildID, input);
    },
    async edit(id, input) {
      const g = guards();
      await g.channel(id);
      if (input.parentID) await g.parent(input.parentID);
      return source.channels.edit(id, input);
    },
    async delete(id, reason) { const g = guards(); await g.channel(id); return source.channels.delete(id, reason); },
    async addRecipient(id, userID) {
      const g = guards();
      const target = await g.dm(id);
      if (!target.ownerID || target.ownerID !== scope.authorID) {
        throw new GuardError('Apenas o dono do grupo pode adicionar participantes.', 'PERMISSION_MISSING_AUTHOR');
      }
      return source.channels.addRecipient(id, userID);
    },
    async removeRecipient(id, userID, options) {
      const g = guards();
      const target = await g.dm(id);
      if (userID !== scope.authorID && (!target.ownerID || target.ownerID !== scope.authorID)) {
        throw new GuardError('Apenas o dono do grupo pode remover outros participantes.', 'PERMISSION_MISSING_AUTHOR');
      }
      return source.channels.removeRecipient(id, userID, options);
    },
    async setSlowmode(id, seconds, reason) { const g = guards(); await g.channel(id); return source.channels.setSlowmode(id, seconds, reason); },
    async slowmode(id) { const g = guards(); await g.channel(id, 'ViewChannel'); return source.channels.slowmode(id); },
    async sendTyping(id) { const g = guards(); await g.readable(id, 'SendMessages'); return source.channels.sendTyping(id); },
    async rtcRegions(id) { const g = guards(); await g.channel(id, 'ViewChannel'); return source.channels.rtcRegions(id); },
    ...(source.channels.follow === undefined ? {} : { async follow(id: string, targetID: string) {
      const g = guards();
      await g.channel(id, 'ManageWebhooks');
      await g.channel(targetID, 'ManageWebhooks');
      return source.channels.follow!(id, targetID);
    } }),
    ...(source.channels.followerStats === undefined ? {} : { async followerStats(id: string) {
      const g = guards();
      await g.channel(id, 'ViewChannel');
      return source.channels.followerStats!(id);
    } }),
    async move(id, position) { const g = guards(); await g.channel(id); return source.channels.move(id, position); },
    async editThreadDefaults(id, input) { const g = guards(); await g.channel(id); return source.channels.editThreadDefaults(id, input); },
    async setDefaultForumLayout(id, layout, reason) { const g = guards(); await g.channel(id); return source.channels.setDefaultForumLayout(id, layout, reason); },
    async setCategory(id, parentID, reason) {
      const g = guards();
      await g.channel(id);
      if (parentID) await g.parent(parentID);
      return source.channels.setCategory(id, parentID, reason);
    },
    async overwrite(id, targetID, input, options) {
      const g = guards();
      await g.channel(id, 'ManageRoles');
      const roles = await source.roles.list(requireGuild(scope.guildID, t));
      const targetRole = roles.find(candidate => candidate.id === targetID);
      if (input.type === 'role' || (input.type === undefined && targetRole)) {
        if (!targetRole) throw new GuardError('Cargo não encontrado no servidor atual.', 'GENERIC');
        await g.roleHierarchy(targetRole, true);
      } else await g.memberHierarchy(targetID);
      await g.permissions(input.allow, id);
      await g.permissions(input.deny, id);
      await g.permissions(input.neutral, id);
      return mutate(() => source.channels.overwrite(id, targetID, { ...input, type: targetRole && input.type !== 'member' ? 'role' : 'member' }, options));
    },
    async lock(id: string, options: { permission?: string; targetID?: string; reason?: string } = {}) {
      const g = guards();
      await g.channel(id, 'ManageChannels');
      return mutate(() => source.channels.lock(id, options));
    },
    async unlock(id: string, options: { permission?: string; targetID?: string; reason?: string } = {}) {
      const g = guards();
      await g.channel(id, 'ManageChannels');
      return mutate(() => source.channels.unlock(id, options));
    },
  }, webhooks: {
    async fetch(id) { return guards().webhook(id); },
    async profile(id, signal) {
      const hook = await guards().webhook(id);
      if (!hook.token) throw new GuardError('Webhook sem token.');
      if (!source.webhooks.profile) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Perfil de webhook indisponível.');
      const data = await source.webhooks.profile(id, signal, hook.token);
      if (data.id !== id || data.guildID !== hook.guildID || data.channelID !== hook.channelID) {
        throw new GuardError('Perfil de webhook fora do canal autorizado.');
      }
      return { ...data, token: null };
    },
    async callback(id, input, signal) {
      const { service, body, event, delivery } = input ?? {};
      if (!['github', 'slack', 'instatus', 'libredesk'].includes(service) || !body || typeof body !== 'object' || Array.isArray(body)
        || (event !== undefined || delivery !== undefined) && service !== 'github'
        || event !== undefined && (typeof event !== 'string' || !/^[a-z_]{1,64}$/.test(event))
        || delivery !== undefined && (typeof delivery !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(delivery))) {
        throw new GuardError('Dados de integração inválidos.', 'INVALID_ARGUMENT');
      }
      const g = guards(), hook = await g.webhook(id);
      if (!hook.token) throw new GuardError('Webhook sem token.');
      await g.allowed('ViewChannel', hook.channelID);
      await g.allowed('SendMessages', hook.channelID);
      if (!source.webhooks.callback) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Integração de webhook indisponível.');
      return source.webhooks.callback(id, { service, body, event, delivery }, signal, hook.token);
    },
    async listGuild(id) {
      const g = guards(); g.guild(id);
      await g.allowed('ManageWebhooks');
      if (!source.webhooks.listGuild) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'Webhooks de servidor indisponíveis.');
      return (await source.webhooks.listGuild(id)).filter(item => item.guildID === id);
    },
    async create(id, name, reason) { const g = guards(); await g.channel(id, 'ManageWebhooks'); return source.webhooks.create(id, name, reason); },
    async list(id) {
      await guards().channel(id, 'ManageWebhooks');
      return (await source.webhooks.list(id)).filter(item => item.guildID === scope.guildID && item.channelID === id);
    },
    async send(id, token, input) { const g = guards(); await g.webhook(id); return source.webhooks.send(id, token, input); },
    async fetchMessage(id, token, messageID, options) {
      const g = guards();
      await g.webhook(id);
      normalizeWebhookMessageOptions(options);
      return options === undefined
        ? source.webhooks.fetchMessage(id, token, messageID)
        : source.webhooks.fetchMessage(id, token, messageID, options);
    },
    async editMessage(id, token, messageID, input) { const g = guards(); await g.webhook(id); return source.webhooks.editMessage(id, token, messageID, input); },
    async deleteMessage(id, token, messageID, options) {
      const g = guards();
      await g.webhook(id);
      normalizeWebhookMessageOptions(options);
      return options === undefined
        ? source.webhooks.deleteMessage(id, token, messageID)
        : source.webhooks.deleteMessage(id, token, messageID, options);
    },
    async edit(id, token, input, reason) {
      const g = guards();
      const target = await g.webhook(id);
      const patch = normalizeWebhookEditInput(input);
      if (patch.channelID !== undefined && patch.channelID !== target.channelID) {
        await g.channel(patch.channelID, 'ManageWebhooks');
      }
      return reason === undefined ? source.webhooks.edit(id, token, input) : source.webhooks.edit(id, token, input, reason);
    },
    async delete(id, token) { const g = guards(); await g.webhook(id); return source.webhooks.delete(id, token); },
  } };
}
