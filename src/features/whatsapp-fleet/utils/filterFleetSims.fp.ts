// src/features/whatsapp-fleet/utils/filterFleetSims.fp.ts (< 350 lines | AEG-042, AEG-046, AEG-043-P)

import { FLEET_MASTER_PHONE_DIGITS } from '../../whatsapp/fleet.constants';

export type FleetStatusFilter = 'ALL' | 'READY' | 'NEEDS_PAIRING' | 'DISCONNECTED' | 'UNDER_REVIEW';

export type FleetRoleTierFilter = 'ALL' | 'MASTER' | 'AI_CAMPAIGN' | 'AGENT_HUNTER';

export interface FleetSimFilterCriteria {
  readonly searchQuery: string;
  readonly status: FleetStatusFilter;
  readonly roleTier: FleetRoleTierFilter;
}

export interface FleetSimFilterable {
  readonly phoneDigits: string;
  readonly accountKey?: string;
  readonly maskedPhone?: string | null;
  readonly label?: string | null;
  readonly displayName?: string | null;
  readonly role?: string | null;
  readonly roleTier?: string | null;
  readonly tier?: string | null;
  readonly status: string;
  readonly isPrimaryMaster?: boolean;
  readonly isPinnedMaster?: boolean;
}

const READY_STATUSES = new Set(['READY', 'CONNECTED', 'AUTHENTICATED']);
const NEEDS_PAIRING_STATUSES = new Set(['NEEDS_PAIRING', 'PAIRING', 'INITIALIZING', 'SYNCING']);
const DISCONNECTED_STATUSES = new Set(['DISCONNECTED', 'OFFLINE', 'RECOVERING']);

const MASTER_ROLES = new Set(['MASTER', 'SOVEREIGN_MASTER', 'PRIMARY_MASTER', 'MASTER_HELPER']);
const AI_CAMPAIGN_ROLES = new Set(['AI_CAMPAIGN', 'SERVANT', 'CAMPAIGN']);
const AGENT_HUNTER_ROLES = new Set(['AGENT_HUNTER', 'HUNTER', 'SECONDARY']);

function normalizeToken(value: string | null | undefined): string {
  return (value ?? '').trim().toUpperCase();
}

function isMasterSim(sim: FleetSimFilterable): boolean {
  if (sim.isPrimaryMaster || sim.isPinnedMaster) return true;
  const digits = (sim.phoneDigits ?? '').replace(/\D/g, '');
  const phone = (sim.maskedPhone ?? '').trim();
  if (digits === FLEET_MASTER_PHONE_DIGITS || phone === '***0056') return true;
  const role = normalizeToken(sim.role ?? sim.roleTier ?? sim.tier);
  return role === 'MASTER' || role === 'SOVEREIGN_MASTER' || role === 'PRIMARY_MASTER';
}

function matchesFleetStatus(simStatus: string, filterStatus: FleetStatusFilter): boolean {
  if (filterStatus === 'ALL') return true;
  const normalized = normalizeToken(simStatus);
  switch (filterStatus) {
    case 'READY':
      return READY_STATUSES.has(normalized);
    case 'NEEDS_PAIRING':
      return NEEDS_PAIRING_STATUSES.has(normalized);
    case 'DISCONNECTED':
      return DISCONNECTED_STATUSES.has(normalized);
    case 'UNDER_REVIEW':
      return normalized === 'UNDER_REVIEW';
    default:
      return true;
  }
}

function matchesFleetRoleTier(
  sim: FleetSimFilterable,
  filterRoleTier: FleetRoleTierFilter
): boolean {
  if (filterRoleTier === 'ALL') return true;
  const roleTokens = [
    normalizeToken(sim.role),
    normalizeToken(sim.roleTier),
    normalizeToken(sim.tier),
  ].filter(Boolean);

  if (filterRoleTier === 'MASTER') {
    return isMasterSim(sim) || roleTokens.some(token => MASTER_ROLES.has(token));
  }
  if (filterRoleTier === 'AI_CAMPAIGN') {
    return roleTokens.some(token => AI_CAMPAIGN_ROLES.has(token));
  }
  if (filterRoleTier === 'AGENT_HUNTER') {
    return roleTokens.some(token => AGENT_HUNTER_ROLES.has(token));
  }
  return true;
}

function matchesFleetSearchQuery(sim: FleetSimFilterable, searchQuery: string): boolean {
  const needle = searchQuery.trim().toLowerCase();
  if (!needle) return true;

  const haystack = [
    sim.phoneDigits,
    sim.accountKey,
    sim.maskedPhone,
    sim.label,
    sim.displayName,
    sim.role,
    sim.roleTier,
    sim.tier,
  ]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(' ')
    .toLowerCase();

  return haystack.includes(needle);
}

/**
 * Pure FP filter + master-pinning helper for WhatsApp fleet SIMs (AEG-046).
 */
export function filterFleetSims<T extends FleetSimFilterable>(
  sims: readonly T[],
  criteria: FleetSimFilterCriteria
): T[] {
  const matched = sims.filter(
    sim =>
      matchesFleetSearchQuery(sim, criteria.searchQuery) &&
      matchesFleetStatus(sim.status, criteria.status) &&
      matchesFleetRoleTier(sim, criteria.roleTier)
  );

  const masters: T[] = [];
  const others: T[] = [];
  for (const sim of matched) {
    if (isMasterSim(sim)) {
      masters.push(sim);
    } else {
      others.push(sim);
    }
  }

  return [...masters, ...others];
}
