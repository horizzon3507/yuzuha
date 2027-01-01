import { PermissionFlags } from '@fluxerjs/core';
import { YuzuhaError } from '../shared/errors.js';

const normalize = (name: string): string => name.replaceAll('_', '').toLowerCase();
// Fluxer HTTP permissions that are not yet named by Fluxer.js 3.5.0.
export const fluxerPermissions = Object.freeze({ ...PermissionFlags, UseSoundboard: 1n << 42n,
  UseExternalSounds: 1n << 45n, SendPolls: 1n << 49n, ModerateStage: 1n << 55n, SeeVotesOnAnonymousPolls: 1n << 56n });
const flags = new Map(Object.entries(fluxerPermissions).map(([key, value]) => [normalize(key), value]));

export function permission(name: string): bigint {
  const value = flags.get(normalize(name));
  if (typeof value !== 'bigint') throw new YuzuhaError('PERMISSION', `Permissão desconhecida: ${name}.`);
  return value;
}

export function hasPermission(bits: bigint, name: string, owner = false): boolean {
  const needed = permission(name);
  return owner || (bits & PermissionFlags.Administrator) !== 0n || (bits & needed) === needed;
}
