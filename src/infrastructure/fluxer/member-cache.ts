import type { ModerationMember } from '../../domain/moderation.js';
import { ConfigError } from '../../shared/errors.js';

export interface MemberCacheOptions {
  ttlMs: number;
  max?: number;
  now?: () => number;
}

const MAX_TTL_MS = 3_600_000;
const DEFAULT_MAX_ENTRIES = 10_000;
const MAX_ENTRIES_LIMIT = 1_000_000;

interface CacheEntry {
  memberKey: string;
  value: ModerationMember;
  expiresAt: number;
}

function cacheKey(guildID: string, userID: string, channelID?: string): string {
  return `${guildID}\0${userID}\0${channelID ?? ''}`;
}

/** Bounded LRU+TTL cache of resolved ModerationMember snapshots for FluxerTransport. */
export class MemberCache {
  private readonly ttlMs: number;
  private readonly max: number;
  private readonly now: () => number;
  private readonly byMember = new Map<string, Set<string>>();
  private readonly insertionOrder = new Set<string>();
  private epoch = 0;
  private readonly entries = new Map<string, CacheEntry>();

  constructor(options: MemberCacheOptions) {
    if (!options || typeof options !== 'object' || Array.isArray(options)) {
      throw new ConfigError('MEMBER_CACHE_OPTIONS', 'Opções do cache de membros inválidas.');
    }
    if (!Number.isInteger(options.ttlMs) || options.ttlMs < 1 || options.ttlMs > MAX_TTL_MS) {
      throw new ConfigError('MEMBER_CACHE_OPTIONS', `ttlMs do cache de membros deve ser um inteiro entre 1 e ${MAX_TTL_MS}.`);
    }
    const max = options.max ?? DEFAULT_MAX_ENTRIES;
    if (!Number.isInteger(max) || max < 1 || max > MAX_ENTRIES_LIMIT) {
      throw new ConfigError('MEMBER_CACHE_OPTIONS', `max do cache de membros deve ser um inteiro entre 1 e ${MAX_ENTRIES_LIMIT}.`);
    }
    if (options.now !== undefined && typeof options.now !== 'function') {
      throw new ConfigError('MEMBER_CACHE_OPTIONS', 'now do cache de membros deve ser uma função.');
    }
    this.ttlMs = options.ttlMs;
    this.max = max;
    this.now = options.now ?? Date.now;
  }

  /** Changes whenever gateway invalidation may have overtaken a REST read. */
  get revision(): number { return this.epoch; }

  private remove(key: string): void {
    const entry = this.entries.get(key);
    if (!entry) return;
    this.entries.delete(key);
    this.insertionOrder.delete(key);
    const keys = this.byMember.get(entry.memberKey)!;
    keys.delete(key);
    if (!keys.size) this.byMember.delete(entry.memberKey);
  }

  get size(): number {
    return this.entries.size;
  }

  get(guildID: string, userID: string, channelID?: string): ModerationMember | undefined {
    const key = cacheKey(guildID, userID, channelID);
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (this.now() >= entry.expiresAt) {
      this.remove(key);
      return undefined;
    }
    this.entries.delete(key);
    this.entries.set(key, entry);
    return structuredClone(entry.value);
  }

  set(guildID: string, userID: string, member: ModerationMember, channelID?: string): void {
    const key = cacheKey(guildID, userID, channelID);
    const now = this.now();
    const value = structuredClone(member);
    this.remove(key);
    if (this.entries.size >= this.max) {
      // All entries share one TTL. Reads refresh LRU order but not expiry.
      const first = this.insertionOrder.values().next().value!;
      this.remove(this.entries.get(first)!.expiresAt <= now ? first : this.entries.keys().next().value!);
    }
    const memberKey = cacheKey(guildID, userID);
    const keys = this.byMember.get(memberKey) ?? new Set<string>();
    keys.add(key);
    this.byMember.set(memberKey, keys);
    this.insertionOrder.add(key);
    this.entries.set(key, { memberKey, value, expiresAt: now + this.ttlMs });
  }

  invalidateMember(guildID: string, userID: string): void {
    this.epoch++;
    const keys = this.byMember.get(cacheKey(guildID, userID));
    if (keys) for (const key of keys) this.remove(key);
  }

  invalidateGuild(guildID: string): void {
    this.epoch++;
    const prefix = guildID + '\0';
    for (const key of this.entries.keys()) if (key.startsWith(prefix)) this.remove(key);
  }

  invalidateChannel(channelID: string): void {
    if (!channelID) return;
    this.epoch++;
    const suffix = '\0' + channelID;
    for (const key of this.entries.keys()) if (key.endsWith(suffix)) this.remove(key);
  }

  clear(): void {
    this.epoch++;
    this.entries.clear();
    this.byMember.clear();
    this.insertionOrder.clear();
  }
}
