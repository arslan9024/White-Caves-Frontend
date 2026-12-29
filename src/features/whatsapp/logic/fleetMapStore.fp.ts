// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/logic/fleetMapStore.fp.ts
// AEGIS V6.0 | Pure FP Map Reducers & Ghost-Row Rejector
// ============================================================================

import { FLEET_MASTER_PHONE_DIGITS } from '../fleet.constants';
import type { FleetSimEntity } from '../store/fleetStore.fp';
import type {
  FleetFilterTab,
  FleetRoleFilter,
  FleetSim,
  FleetSimMap,
  FleetSimRole,
  PairingStageEvent,
} from '../types/fleet.types';

const ROLE_PRIORITY: Record<FleetSimRole, number> = {
  MASTER: 0,
  CAPTAIN: 1,
  HUNTER: 2,
  AGENT: 3,
};

/** Rejects legacy hardcoded `00000` ghost rows or malformed phoneDigits */
export const isValidFleetSim = (sim: Partial<FleetSim>): sim is FleetSim => {
  const digits = (sim.phoneDigits ?? '').replace(/\D/g, '');
  if (!digits || !/^[1-9]\d{6,14}$/.test(digits)) return false;
  if (!sim.phoneNumber && !sim.maskedPhone) return false;
  if (digits.includes('00000') || digits.endsWith('0000')) return false;
  if (sim.maskedPhone && /(?:^|\D)0000$/.test(sim.maskedPhone.trim())) return false;
  if (sim.phoneNumber) {
    if (sim.phoneNumber.endsWith('00000')) return false;
    return /^\+?[1-9]\d{6,14}$/.test(sim.phoneNumber.replace(/\s+/g, ''));
  }
  return true;
};

/** Hydrates an O(1) Map<phoneDigits, FleetSim> from API payload, deduplicating by phoneDigits & phone */
export const hydrateFleetMap = (sims: readonly FleetSim[]): FleetSimMap => {
  const next = new Map<string, FleetSim>();
  const seenPhones = new Set<string>();

  for (const raw of sims) {
    if (!isValidFleetSim(raw)) continue;
    const digits = raw.phoneDigits.replace(/\D/g, '');
    const normalizedPhone = (raw.phoneNumber || raw.maskedPhone || digits).replace(/\s+/g, '');
    if (next.has(digits) || seenPhones.has(normalizedPhone)) continue;

    seenPhones.add(normalizedPhone);
    const normalizedPhoneDigits = normalizedPhone.replace(/\D/g, '');
    const isMasterAccount =
      digits === FLEET_MASTER_PHONE_DIGITS ||
      normalizedPhoneDigits === FLEET_MASTER_PHONE_DIGITS ||
      raw.role === 'MASTER';
    const fallbackMask = `***${digits.slice(-4)}`;
    next.set(digits, {
      ...raw,
      phoneDigits: digits,
      phoneNumber: normalizedPhone,
      maskedPhone: raw.maskedPhone ?? fallbackMask,
      role: isMasterAccount ? 'MASTER' : (raw.role ?? 'HUNTER'),
      label: raw.label ?? raw.maskedPhone ?? digits,
      deviceLinked: raw.deviceLinked ?? raw.status === 'READY',
      threeWayVerified: raw.threeWayVerified ?? false,
      updatedAt: raw.updatedAt ?? '',
    });
  }
  return next;
};

const extractLast4 = (value?: string | null): string => {
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  return digits.length >= 4 ? digits.slice(-4) : '';
};

const resolveFleetSimKey = (
  current: FleetSimMap,
  phoneDigits?: string | null,
  sessionId?: string | null
): string | null => {
  if (phoneDigits && current.has(phoneDigits)) return phoneDigits;
  const normalizedDigits = phoneDigits ? phoneDigits.replace(/\D/g, '') : '';
  if (normalizedDigits && current.has(normalizedDigits)) return normalizedDigits;

  const sessionDigits = sessionId ? sessionId.replace(/^session-/i, '').replace(/\D/g, '') : '';
  if (sessionDigits && current.has(sessionDigits)) return sessionDigits;
  if (sessionId && current.has(sessionId)) return sessionId;

  const targetLast4 = extractLast4(phoneDigits) || extractLast4(sessionId);
  if (targetLast4 && targetLast4 !== '0000') {
    for (const [key, sim] of current.entries()) {
      const simLast4 =
        extractLast4(sim.phoneDigits) ||
        extractLast4(sim.phoneNumber) ||
        extractLast4(sim.maskedPhone) ||
        extractLast4(key);
      if (simLast4 === targetLast4) {
        return key;
      }
    }
  }
  return null;
};

const normalizeLiveStatus = (raw?: string | null): FleetSim['status'] | undefined => {
  if (!raw) return undefined;
  const upper = raw.toUpperCase();
  if (upper === 'CONNECTED' || upper === 'ONLINE') return 'READY';
  if (upper === 'CODE_READY' || upper === 'QR_READY') return 'PAIRING';
  if (
    upper === 'CLEANING_LOCKS' ||
    upper === 'LAUNCHING_BROWSER' ||
    upper === 'LOADING_WA_WEB' ||
    upper === 'REQUESTING_CODE'
  ) {
    return 'INITIALIZING';
  }
  if (upper === 'AUTHENTICATED_SYNCING') return 'SYNCING';
  if (upper === 'ERROR') return 'DISCONNECTED';
  return raw as FleetSim['status'];
};

export interface LiveFleetStatusPayload {
  readonly phoneDigits?: string | null;
  readonly sessionId?: string | null;
  readonly status?: string | null;
  readonly state?: string | null;
  readonly stage?: string | null;
  readonly deviceLinked?: boolean;
  readonly threeWayVerified?: boolean;
  readonly updatedAt?: string | null;
  readonly timestamp?: string | null;
}

/** Applies a real-time Socket.IO status, pairing, or heartbeat payload into the Map */
export const applyLiveStatusEventToMap = (
  current: FleetSimMap,
  payload: LiveFleetStatusPayload
): FleetSimMap => {
  const key = resolveFleetSimKey(current, payload.phoneDigits, payload.sessionId);
  if (!key) return current;
  const existing = current.get(key);
  if (!existing) return current;

  const nextStatus =
    normalizeLiveStatus(payload.status) ??
    normalizeLiveStatus(payload.state) ??
    normalizeLiveStatus(payload.stage) ??
    existing.status;

  const next = new Map(current);
  next.set(key, {
    ...existing,
    status: nextStatus,
    deviceLinked:
      payload.deviceLinked ??
      (nextStatus === 'READY' || nextStatus === 'AUTHENTICATED' || nextStatus === 'SYNCING'
        ? true
        : nextStatus === 'DISCONNECTED' || nextStatus === 'NEEDS_PAIRING'
          ? false
          : existing.deviceLinked),
    threeWayVerified: payload.threeWayVerified ?? existing.threeWayVerified,
    updatedAt: payload.updatedAt ?? payload.timestamp ?? existing.updatedAt,
  });
  return next;
};

/** Applies a real-time Socket.IO pairing stage update into the Map */
export const applyStageEventToMap = (
  current: FleetSimMap,
  event: PairingStageEvent
): FleetSimMap => {
  const key = resolveFleetSimKey(current, event.phoneDigits);
  if (!key) return current;
  const existing = current.get(key);
  if (!existing) return current;

  const nextStatus = normalizeLiveStatus(event.stage) ?? existing.status;
  const next = new Map(current);
  next.set(key, {
    ...existing,
    status: nextStatus,
    deviceLinked:
      nextStatus === 'READY' || nextStatus === 'AUTHENTICATED' || nextStatus === 'SYNCING'
        ? true
        : nextStatus === 'DISCONNECTED' || nextStatus === 'NEEDS_PAIRING'
          ? false
          : existing.deviceLinked,
    updatedAt: event.updatedAt ?? existing.updatedAt,
  });
  return next;
};

/** Upserts a single SIM record (used after CRUD add/edit or modal close reconciliation) */
export const upsertFleetSim = (current: FleetSimMap, sim: FleetSim): FleetSimMap => {
  if (!isValidFleetSim(sim)) return current;
  const digits = sim.phoneDigits.replace(/\D/g, '');
  const next = new Map(current);
  next.set(digits, { ...sim, phoneDigits: digits });
  return next;
};

/** Removes a deleted SIM from the Map */
export const removeFleetSim = (current: FleetSimMap, phoneDigits: string): FleetSimMap => {
  const digits = phoneDigits.replace(/\D/g, '') || phoneDigits;
  if (!current.has(digits)) return current;
  const next = new Map(current);
  next.delete(digits);
  return next;
};

/** Computes single-pass badge counts for the unified filter toolbar */
export const computeFleetStatusCounts = (map: FleetSimMap): Record<FleetFilterTab, number> => {
  const counts: Record<FleetFilterTab, number> = {
    ALL: 0,
    READY: 0,
    NEEDS_PAIRING: 0,
    COOLDOWN: 0,
    DISCONNECTED: 0,
    UNDER_REVIEW: 0,
  };

  for (const sim of map.values()) {
    counts.ALL += 1;
    if (sim.status in counts) {
      counts[sim.status as FleetFilterTab] += 1;
    }
    if (sim.status === 'DISCONNECTED') {
      counts.NEEDS_PAIRING += 1;
    }
  }
  return counts;
};

/** Resolves 0-based positional slot index via findIndex(phoneDigits) */
export const resolveSimSlotIndex = (
  sims: readonly { readonly phoneDigits: string }[],
  phoneDigits: string
): number => sims.findIndex(item => item.phoneDigits === phoneDigits);

/** Filters and sorts Map entries deterministically by Role Priority -> phoneDigits / findIndex */
export const selectFilteredSortedSims = (
  map: FleetSimMap,
  activeFilter: FleetFilterTab,
  searchQuery: string,
  roleFilter: FleetRoleFilter = 'ALL'
): readonly FleetSim[] => {
  const q = searchQuery.trim().toLowerCase();
  const orderedKeys = Array.from(map.keys());
  const result: FleetSim[] = [];

  for (const sim of map.values()) {
    if (roleFilter !== 'ALL' && sim.role !== roleFilter) continue;
    const matchesFilter =
      activeFilter === 'ALL' ||
      sim.status === activeFilter ||
      (activeFilter === 'NEEDS_PAIRING' && sim.status === 'DISCONNECTED');
    if (!matchesFilter) continue;
    if (
      q &&
      !sim.phoneDigits.toLowerCase().includes(q) &&
      !sim.maskedPhone.toLowerCase().includes(q) &&
      !sim.label.toLowerCase().includes(q) &&
      !sim.role.toLowerCase().includes(q)
    ) {
      continue;
    }
    result.push(sim);
  }

  return result.sort((a, b) => {
    const roleDiff = ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role];
    if (roleDiff !== 0) return roleDiff;
    const phoneDiff = a.phoneDigits.localeCompare(b.phoneDigits);
    if (phoneDiff !== 0) return phoneDiff;
    return (
      orderedKeys.findIndex(key => key === a.phoneDigits) -
      orderedKeys.findIndex(key => key === b.phoneDigits)
    );
  });
};

/** Projects the fleet Map into telemetry entities; slotIndex = findIndex(phoneDigits) in Map order */
export const toFleetTelemetryEntityMap = (
  fleetMap: FleetSimMap,
  nowMs: number = Date.now()
): Map<string, FleetSimEntity> => {
  const order = Array.from(fleetMap.keys());
  const entityMap = new Map<string, FleetSimEntity>();
  for (const [id, sim] of fleetMap.entries()) {
    const updatedMs = sim.updatedAt ? Date.parse(sim.updatedAt) : null;
    entityMap.set(id, {
      id,
      slotIndex: order.findIndex(key => key === id),
      label: sim.label,
      role: (sim.role as FleetSimEntity['role']) || 'AGENT',
      phoneMasked: sim.maskedPhone,
      phoneHash: '',
      status: (sim.status as FleetSimEntity['status']) || 'DISCONNECTED',
      deviceLinked: sim.deviceLinked,
      dailySent: 0,
      dailyCap: 0,
      vaultShards: '',
      connectedAt: updatedMs,
      lastHeartbeatAt: updatedMs ?? nowMs,
    });
  }
  return entityMap;
};
