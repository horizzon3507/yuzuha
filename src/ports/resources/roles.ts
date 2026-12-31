export interface RoleInfo {
  guildID?: string;
  createdTimestamp?: number;
  createdAt?: string;
  id: string;
  name: string;
  color: number;
  position: number;
  permissions: string;
  hoist: boolean;
  hoistPosition?: number | null;
  mentionable: boolean;
  unicodeEmoji: string | null;
  icon?: string | null;
  managed: boolean;
}

export interface RoleCreateInput {
  name: string;
  color?: number;
  permissions?: string[];
  hoist?: boolean;
  mentionable?: boolean;
  reason?: string;
}

export interface RoleEditInput {
  name?: string;
  color?: number;
  permissions?: string[];
  hoist?: boolean;
  mentionable?: boolean;
  reason?: string;
}

export interface RolesResources {
  replaceSelfAssignable?(guildID: string, sections: import('../../domain/self-roles.js').SelfRoleSection[], signal?: AbortSignal): Promise<void>;
  memberCounts?(guildID: string, signal?: AbortSignal): Promise<Record<string, number>>;
  resolve(guildID: string, role: string): Promise<RoleInfo>;
  list(guildID: string): Promise<RoleInfo[]>;
  has(guildID: string, userID: string, role: string): Promise<boolean>;
  add(guildID: string, userID: string, role: string): Promise<void>;
  remove(guildID: string, userID: string, role: string): Promise<void>;
  create(guildID: string, input: RoleCreateInput): Promise<RoleInfo>;
  edit(guildID: string, role: string, input: RoleEditInput): Promise<RoleInfo>;
  delete(guildID: string, role: string, reason?: string): Promise<void>;
  move(guildID: string, role: string, position: number): Promise<void>;
  setRoleHoistPositions(guildID: string, updates: { id: string; position: number | null }[]): Promise<RoleInfo[]>;
  resetRoleHoistPositions(guildID: string): Promise<RoleInfo[]>;
  setRolePositions(guildID: string, updates: { id: string; position: number }[]): Promise<RoleInfo[]>;
}
