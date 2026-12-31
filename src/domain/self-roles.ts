import { GuardError } from '../shared/errors.js';

export interface SelfRoleSection {
  id?: string;
  content?: string;
  roles: { id: string; description?: string }[];
  maxRoles?: number | null;
  requiredRoleIDs?: string[];
}

function invalid(): never {
  throw new GuardError('Seções de cargos inválidas.', 'INVALID_ARGUMENT');
}

export function roleID(value: unknown): string {
  if (typeof value === 'number' && Number.isSafeInteger(value)) value = String(value);
  if (typeof value !== 'string' || !/^[1-9]\d{0,18}$/.test(value) || BigInt(value) > 9223372036854775807n) invalid();
  return value;
}

function fields(value: unknown, allowed: string[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).some(k => !allowed.includes(k))) invalid();
  return value as Record<string, unknown>;
}

function text(value: unknown) {
  if (value !== undefined && typeof value !== 'string') invalid();
  return value;
}

export function selfRoleSections(input: unknown): SelfRoleSection[] {
  if (!Array.isArray(input) || input.length > 10) invalid();
  const ids = new Set<string>();
  return Array.from(input, item => {
    const section = fields(item, ['id', 'content', 'roles', 'maxRoles', 'requiredRoleIDs']);
    const { id, roles, maxRoles, requiredRoleIDs: required } = section;
    if (id !== undefined) {
      if (ids.has(roleID(id))) invalid();
      ids.add(roleID(id));
    }
    if (!Array.isArray(roles) || !roles.length || roles.length > 25) invalid();
    if (maxRoles != null && (typeof maxRoles !== 'number' || !Number.isInteger(maxRoles) || maxRoles < 1 || maxRoles > 25)) invalid();
    if (required !== undefined && (!Array.isArray(required) || required.length > 25)) invalid();
    const entries = Array.from(roles, raw => {
      const role = fields(raw, ['id', 'description']);
      return { id: roleID(role.id), description: text(role.description) };
    });
    const requiredRoleIDs = required && Array.from(required, roleID);
    if (new Set(entries.map(role => role.id)).size !== entries.length
      || requiredRoleIDs && new Set(requiredRoleIDs).size !== requiredRoleIDs.length) invalid();
    return { id: id === undefined ? undefined : roleID(id), content: text(section.content), maxRoles, requiredRoleIDs, roles: entries };
  });
}
