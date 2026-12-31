import { fixAnimatedAssetUrl, createCdn } from '../../../domain/cdn.js';
import { auditLogQueryInput, normalizeAuditLogOptions } from '../../../domain/audit-log.js';
import type { Client, DiscoveryApplicationPayload, Guild, GuildMember, PresenceUpdateOptions, User, ProfilePayload } from '@fluxerjs/core';
import type { ActivityInfo, ActivityType, CustomStatusInput, PresenceInput, PresenceStatus } from '../../../ports/resources/common.js';
import { assertActivityInfo, assertPresenceStatus, limitOf, validatePresenceInput } from '../../../ports/resources/common.js';
import type {
  AuditLogInfo,
  AuditLogQueryInput,
  BanInfo,
  GuildInfo,
  MemberInfo,
  UserInfo,
  UsersResources,
  LiveCountsInput,
  ProfileInfo,
} from '../../../ports/resources/users.js';
import type { DiscoveryApplicationInfo } from '../../../ports/resources/users.js';
import type { ChannelInfo } from '../../../ports/resources/channels.js';
import { PartialModerationError, YuzuhaError } from '../../../errors.js';

/** Época Fluxer (01/01/2015 UTC) para derivar timestamps de snowflakes. */
const FLUXER_EPOCH = 1420070400000n;

function profileInfo(profile: ProfilePayload | null, buildURL?: (hash: string) => string | null): ProfileInfo | null {
  if (!profile) return null;
  const fields = profile.userProfile;
  return { pronouns: fields?.pronouns ?? null, bio: fields?.bio ?? null, banner: fields?.banner ?? null,
    bannerURL: fields?.banner ? (buildURL ? buildURL(fields.banner) : null) : null,
    accentColor: fields?.accentColor ?? null, bannerColor: fields?.bannerColor ?? null, theme: fields?.theme ?? null,
    mutualGuildIDs: [...new Set([...(profile.mutualGuildIds ?? []), ...(profile.mutualGuilds ?? []).map(guild => guild.id)])],
    connectedAccounts: (profile.connectedAccounts ?? []).map(account => ({ name: account.name ?? null, type: account.type ?? null })) };
}

type CountsPayload = { counts: { guildId: string; channelId?: string; memberCount: number; onlineCount: number }[] };

function liveCounts<T>(client: Client, event: 'guildCountsUpdate' | 'channelMemberCountsUpdate',
  select: (payload: CountsPayload) => T | undefined, request: () => void, input: LiveCountsInput = {}): Promise<T> {
  const timeout = input.timeout ?? 5000;
  if (!Number.isSafeInteger(timeout) || timeout < 1 || timeout > 60_000) {
    return Promise.reject(new YuzuhaError('COUNTS_TIMEOUT', 'Timeout deve ser de 1 a 60000 milissegundos.'));
  }
  if (input.signal?.aborted) return Promise.reject(input.signal.reason ?? new YuzuhaError('ABORTED', 'Consulta cancelada.'));
  return new Promise<T>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      client.off(event, listener);
      input.signal?.removeEventListener('abort', abort);
    };
    const listener = (payload: CountsPayload) => {
      const result = select(payload);
      if (result !== undefined) { cleanup(); resolve(result); }
    };
    const abort = () => { cleanup(); reject(input.signal?.reason ?? new YuzuhaError('ABORTED', 'Consulta cancelada.')); };
    const timer = setTimeout(() => { cleanup(); reject(new YuzuhaError('COUNTS_TIMEOUT', 'O gateway não respondeu com as contagens no prazo.')); }, timeout);
    client.on(event, listener);
    input.signal?.addEventListener('abort', abort, { once: true });
    try { request(); } catch (error) { cleanup(); reject(error); }
  });
}

/** Tipos de atividade do contrato para os códigos numéricos do gateway. */
const ACTIVITY_NUMBERS: Record<ActivityType, number> = {
  playing: 0,
  listening: 2,
  watching: 3,
  competing: 5,
  custom: 4,
};

function parseCustomStatusEmoji(emoji: string | undefined): { emojiName?: string; emojiId?: string } {
  if (!emoji) return {};
  const trimmed = emoji.trim();
  const mention = /^<a?:([^:>]+):(\d+)>$/.exec(trimmed);
  if (mention) return { emojiName: mention[1]!, emojiId: mention[2]! };
  const pair = /^([^:]+):(\d+)$/.exec(trimmed);
  if (pair) return { emojiName: pair[1]!, emojiId: pair[2]! };
  if (/^\d+$/.test(trimmed)) return { emojiId: trimmed };
  return { emojiName: trimmed };
}

function toCustomStatusOptions(custom: string | CustomStatusInput | null): PresenceUpdateOptions['customStatus'] {
  if (custom === null) return null;
  if (typeof custom === 'string') return { text: custom };
  return { text: custom.text, ...parseCustomStatusEmoji(custom.emoji) };
}

export function buildPresenceUpdateOptions(
  statusOrInput: PresenceStatus | PresenceInput,
  activity?: ActivityInfo,
): PresenceUpdateOptions {
  if (typeof statusOrInput === 'string') {
    const status = assertPresenceStatus(statusOrInput);
    if (activity === undefined) return { status };
    const validatedActivity = assertActivityInfo(activity);
    if (validatedActivity.type === 'custom') {
      return { status, customStatus: { text: validatedActivity.state ?? validatedActivity.name } };
    }
    return {
      status,
      activities: [{
        name: validatedActivity.name,
        type: ACTIVITY_NUMBERS[validatedActivity.type],
        ...(validatedActivity.url === undefined ? {} : { url: validatedActivity.url }),
      }],
    };
  }
  if (activity !== undefined) {
    throw new YuzuhaError('PRESENCE_OPTIONS', 'Não passe o segundo argumento activity ao informar um objeto PresenceInput.');
  }
  const input = validatePresenceInput(statusOrInput);
  const presence: PresenceUpdateOptions = { status: input.status ?? 'online' };
  if (input.afk !== undefined) presence.afk = input.afk;

  const combinedActivities = [
    ...(input.activity ? [input.activity] : []),
    ...(input.activities ?? []),
  ];
  let derivedCustomText: string | undefined;
  if (input.activities !== undefined || input.activity !== undefined) {
    const mapped: NonNullable<PresenceUpdateOptions['activities']> = [];
    for (const item of combinedActivities) {
      if (item.type === 'custom') {
        derivedCustomText ??= item.state ?? item.name;
      } else {
        mapped.push({
          name: item.name,
          type: ACTIVITY_NUMBERS[item.type],
          ...(item.url === undefined ? {} : { url: item.url }),
        });
      }
    }
    if (mapped.length > 0 || input.activities !== undefined) {
      presence.activities = mapped;
    }
  }

  if (input.customStatus !== undefined) {
    presence.customStatus = toCustomStatusOptions(input.customStatus);
  } else if (derivedCustomText !== undefined) {
    presence.customStatus = { text: derivedCustomText };
  }

  return presence;
}

function snowflakeTimestamp(id: string): number {
  return Number((BigInt(id) >> 22n) + FLUXER_EPOCH);
}

export function toUserInfo(user: User): UserInfo {
  return {
    avatar: user.avatar,
    banner: user.banner,
    avatarColor: user.avatarColor,
    discriminator: user.discriminator,
    flags: user.flags,
    globalName: user.globalName,
    system: user.system,
    ...(Reflect.get(user, 'partial') ? { partial: true } : {}),
    id: user.id,
    username: user.username,
    displayName: user.globalName ?? user.username,
    bot: user.bot,
    avatarURL: fixAnimatedAssetUrl(user.avatarURL?.() ?? null),
    bannerURL: fixAnimatedAssetUrl(user.bannerURL?.() ?? null),
    createdTimestamp: user.createdTimestamp,
  };
}

export function toMemberInfo(member: GuildMember): MemberInfo {
  const user = member.user;
  return {
    avatarColor: user.avatarColor,
    discriminator: user.discriminator,
    flags: user.flags,
    globalName: user.globalName,
    system: user.system,
    avatar: member.avatar,
    banner: member.banner,
    guildID: member.guild?.id,
    partial: member.partial,
    deaf: member.deaf,
    mute: member.mute,
    profileFlags: member.profileFlags,
    mentionFlags: member.mentionFlags,
    id: member.id,
    username: user.username,
    displayName: member.displayName,
    bot: user.bot,
    avatarURL: fixAnimatedAssetUrl(member.displayAvatarURL()),
    bannerURL: fixAnimatedAssetUrl(member.bannerURL() ?? user.bannerURL()),
    createdTimestamp: user.createdTimestamp,
    nickname: member.nick,
    joinedTimestamp: member.joinedAt.getTime(),
    roles: [...member.roles.roleIds],
    permissions: member.permissions.bitfield.toString(),
    timedOutUntil: member.communicationDisabledUntil?.getTime() ?? null,
  };
}

export function toGuildInfo(guild: Guild): GuildInfo {
  return {
    available: guild.available,
    ...(Reflect.get(guild, 'partial') ? { partial: true } : {}),
    afkChannelId: guild.afkChannelId,
    afkTimeout: guild.afkTimeout,
    banner: guild.banner,
    bannerHeight: guild.bannerHeight ?? null,
    bannerWidth: guild.bannerWidth ?? null,
    icon: guild.icon,
    splash: guild.splash,
    splashURL: fixAnimatedAssetUrl(guild.splashURL?.() ?? null),
    splashHeight: guild.splashHeight ?? null,
    splashWidth: guild.splashWidth ?? null,
    splashCardAlignment: guild.splashCardAlignment,
    embedSplash: guild.embedSplash,
    verificationLevel: guild.verificationLevel,
    mfaLevel: guild.mfaLevel,
    nsfwLevel: guild.nsfwLevel,
    nsfw: guild.nsfw,
    contentWarningLevel: guild.contentWarningLevel,
    contentWarningText: guild.contentWarningText,
    disabledOperations: guild.disabledOperations,
    defaultMessageNotifications: guild.defaultMessageNotifications,
    explicitContentFilter: guild.explicitContentFilter,
    messageHistoryCutoff: guild.messageHistoryCutoff,
    systemChannelFlags: guild.systemChannelFlags,
    systemChannelId: guild.systemChannelId,
    rulesChannelId: guild.rulesChannelId,
    vanityURLCode: guild.vanityURLCode,
    onlineCount: guild.onlineCount,
    id: guild.id,
    name: guild.name,
    ownerID: guild.ownerId,
    iconURL: fixAnimatedAssetUrl(guild.iconURL()),
    bannerURL: fixAnimatedAssetUrl(guild.bannerURL()),
    maxStageVideoChannelUsers: guild.maxStageVideoChannelUsers,
    memberCount: guild.memberCount,
    createdTimestamp: guild.createdTimestamp,
    features: [...guild.features],
  };
}

function toDiscoveryApplicationInfo(payload: DiscoveryApplicationPayload): DiscoveryApplicationInfo {
  return { guildID: payload.guildId, status: payload.status, description: payload.description,
    categoryType: payload.categoryType, primaryLanguage: payload.primaryLanguage ?? null,
    customTags: payload.customTags, appliedAt: payload.appliedAt, reviewedAt: payload.reviewedAt ?? null,
    guildNsfwLevel: payload.guildNsfwLevel ?? null };
}

export function createUsersResources(client: Client, cdn: import('../../../domain/cdn.js').Cdn = createCdn()): UsersResources {
  return {
    async leaveGuild(guildID) {
      if (!client.user) throw new YuzuhaError('NATIVE_UNAVAILABLE', 'O client ainda não possui um usuário autenticado.');
      await client.user.leaveGuild(guildID);
    },
    async bannerURL(userID, guildID, options) {
      const result = await client.users.fetchWithProfile(userID, { guildId: guildID });
      const serverHash = guildID ? result.serverProfile?.userProfile?.banner : null;
      if (serverHash) return cdn.memberBanner(guildID!, userID, serverHash, options);
      const globalHash = result.globalProfile?.userProfile?.banner;
      return globalHash ? cdn.banner(userID, globalHash, options) : null;
    },
    async profile(userID, guildID) {
      const result = await client.users.fetchWithProfile(userID, { guildId: guildID });
      return { user: toUserInfo(result.user), member: result.member ? toMemberInfo(result.member) : null,
        globalProfile: profileInfo(result.globalProfile, hash => cdn.banner(userID, hash)),
        serverProfile: profileInfo(result.serverProfile, hash => guildID ? cdn.memberBanner(guildID, userID, hash) : null) };
    },
    async guildCounts(guildID, input) {
      return liveCounts(client, 'guildCountsUpdate', payload => {
        const count = payload.counts.find(item => item.guildId === guildID);
        return count ? { guildID, memberCount: count.memberCount, onlineCount: count.onlineCount } : undefined;
      }, () => client.requestGuildCounts({ guildIds: [guildID] }), input);
    },
    async channelCounts(guildID, channelID, input) {
      return liveCounts(client, 'channelMemberCountsUpdate', payload => {
        const count = payload.counts.find(item => item.guildId === guildID && item.channelId === channelID);
        return count ? { guildID, channelID, memberCount: count.memberCount, onlineCount: count.onlineCount } : undefined;
      }, () => client.requestChannelMemberCounts({ guildId: guildID, channelId: channelID }), input);
    },
    async user(id: string): Promise<UserInfo> {
      return toUserInfo(await client.users.fetch(id, { force: true }));
    },
    async member(guildID: string, userID: string): Promise<MemberInfo> {
      const guild = await client.guilds.resolve(guildID);
      return toMemberInfo(await guild.members.fetch(userID, { force: true }));
    },
    async members(guildID: string, limit?: number): Promise<MemberInfo[]> {
      const guild = await client.guilds.resolve(guildID);
      return (await guild.members.fetch({ limit: limitOf(limit, 50, 1000) })).map(toMemberInfo);
    },
    async memberCount(guildID: string): Promise<number> {
      const guild = await client.guilds.fetch(guildID, { force: true });
      if (guild.memberCount !== null) return guild.memberCount;
      return (await guild.members.fetch({ limit: 1000 })).length;
    },
    async guild(guildID: string): Promise<GuildInfo> {
      return toGuildInfo(await client.guilds.fetch(guildID, { force: true }));
    },
    async resolveBan(guildID, query) {
      const { matchCandidates, mentionID, rankCandidates } = await import('../../../domain/resolvers.js');
      const text = query.trim();
      const guild = await client.guilds.fetch(guildID, { force: true });
      const bans = (await guild.fetchBans()).map(ban => ({ userID: ban.user.id, username: ban.user.username, reason: ban.reason }));
      const id = mentionID(text);
      if (id) {
        const ban = bans.find(entry => entry.userID === id);
        if (!ban) return { status: 'missing' as const, query: text };
        return { status: 'found' as const, id, label: ban.username, reason: ban.reason, via: /^\d+$/.test(text) ? 'id' as const : 'mention' as const };
      }
      const match = matchCandidates(text, bans.map(ban => ({ id: ban.userID, label: ban.username, reason: ban.reason, names: [ban.username] })));
      if (!match) return { status: 'missing' as const, query: text };
      if (match.items.length === 1) {
        const ban = match.items[0]!;
        return { status: 'found' as const, id: ban.id, label: ban.label, reason: ban.reason ?? null, via: match.kind };
      }
      return { status: 'ambiguous' as const, candidates: rankCandidates(match.items.map(ban => ({ id: ban.id, label: ban.label }))) };
    },
    async getBan(guildID, userID) {
      const guild = await client.guilds.fetch(guildID, { force: true });
      const ban = (await guild.fetchBans()).find(item => item.user.id === userID);
      return ban ? { userID: ban.user.id, username: ban.user.username, reason: ban.reason,
        guildID: ban.guildId, expiresAt: ban.expiresAt?.toISOString() ?? null, user: toUserInfo(ban.user) } : null;
    },
    async bans(guildID: string, limit?: number): Promise<BanInfo[]> {
      const guild = await client.guilds.fetch(guildID, { force: true });
      const capped = limitOf(limit, 50, 1000);
      return (await guild.fetchBans()).slice(0, capped)
        .map(ban => ({ userID: ban.user.id, username: ban.user.username, reason: ban.reason,
          guildID: ban.guildId, expiresAt: ban.expiresAt?.toISOString() ?? null, user: toUserInfo(ban.user) }));
    },
    async auditLogs(guildID: string, input?: number | AuditLogQueryInput): Promise<AuditLogInfo[]> {
      const query = auditLogQueryInput(input);
      const guild = await client.guilds.fetch(guildID, { force: true });
      const { entries } = await guild.fetchAuditLogs({
        limit: query.limit,
        ...(query.before === undefined ? {} : { before: query.before }),
        ...(query.after === undefined ? {} : { after: query.after }),
        ...(query.userID === undefined ? {} : { userId: query.userID }),
        ...(query.actionType === undefined ? {} : { actionType: query.actionType }),
      });
      return entries.map(entry => ({
        id: entry.id,
        actionType: entry.actionType,
        userID: entry.userId,
        targetID: entry.targetId,
        reason: entry.reason,
        createdTimestamp: snowflakeTimestamp(entry.id),
        changes: (entry.changes ?? []).map(change => ({
          key: change.key,
          ...(change.oldValue === undefined ? {} : { oldValue: change.oldValue }),
          ...(change.newValue === undefined ? {} : { newValue: change.newValue }),
        })),
        options: normalizeAuditLogOptions(entry.options),
      }));
    },
    async searchMembers(guildID, query, limit, offset = 0) {
      if (!Number.isSafeInteger(offset) || offset < 0) throw new YuzuhaError('MEMBER_OFFSET', 'Offset deve ser inteiro a partir de 0.');
      const guild = await client.guilds.resolve(guildID);
      const result = await guild.members.search({ query, limit: limitOf(limit, 25, 100), offset });
      return { members: result.members.map(hit => ({ userID: hit.userId, username: hit.username,
        displayName: hit.nickname ?? hit.globalName ?? hit.username, nickname: hit.nickname })),
        total: result.total ?? null, hasMore: result.hasMore ?? false, indexing: result.indexing ?? false };
    },
    async editMember(guildID, userID, input) {
      const guild = await client.guilds.resolve(guildID);
      const member = await guild.members.fetch(userID, { force: true });
      const edited = await member.edit({ ...(input.nickname === undefined ? {} : { nick: input.nickname }),
        ...(input.roles === undefined ? {} : { roles: [...input.roles] }), reason: input.reason });
      try { return toMemberInfo(edited); }
      catch (error) { throw new PartialModerationError('editMember', userID, error); }
    },
    async setNickname(guildID, userID, nickname, reason) {
      const guild = await client.guilds.resolve(guildID);
      const member = await guild.members.fetch(userID, { force: true });
      return toMemberInfo(await member.edit({ nick: nickname, reason }));
    },
    async editGuild(guildID, input) {
      const guild = await client.guilds.resolve(guildID);
      const { systemChannelID, afkChannelID, ...fields } = input;
      return toGuildInfo(await guild.edit({ ...fields, systemChannelId: systemChannelID, afkChannelId: afkChannelID }));
    },
    async me(guildID) {
      const guild = await client.guilds.resolve(guildID);
      return toMemberInfo(await guild.members.fetchMe());
    },
    async transferOwnership(guildID, userID): Promise<void> {
      await (await client.guilds.resolve(guildID)).transferOwnership(userID);
    },
    async withdrawDiscoveryApplication(guildID): Promise<void> {
      await (await client.guilds.resolve(guildID)).withdrawDiscoveryApplication();
    },
    async discoveryStatus(guildID) {
      const status = await (await client.guilds.resolve(guildID)).fetchDiscoveryStatus();
      return { application: status.application ? toDiscoveryApplicationInfo(status.application) : null,
        eligible: status.eligible, minMemberCount: status.minMemberCount };
    },
    async applyForDiscovery(guildID, input) {
      return toDiscoveryApplicationInfo(await (await client.guilds.resolve(guildID)).applyForDiscovery(input));
    },
    async editDiscoveryApplication(guildID, input) {
      return toDiscoveryApplicationInfo(await (await client.guilds.resolve(guildID)).editDiscoveryApplication(input));
    },
    async setPresence(statusOrInput: PresenceStatus | PresenceInput, activity?: ActivityInfo): Promise<void> {
      const presence = buildPresenceUpdateOptions(statusOrInput, activity);
      const self = client.user;
      if (!self) throw new YuzuhaError('NOT_READY', 'O cliente ainda não está pronto para definir presença.');
      self.setPresence(presence);
    },
    async createDM(userID): Promise<ChannelInfo> {
      const user = await client.users.fetch(userID, { force: true });
      const dm = await user.createDM();
      return { id: dm.id, name: '', type: 1, guildID: null, parentID: null, position: 0,
        topic: null, slowmode: 0, nsfw: false };
    },
  };
}
