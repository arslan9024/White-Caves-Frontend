// src/pages/serverStatus/sequentialPairingQueue.fp.ts
// Pure FP helpers for sequential 8-digit WhatsApp pairing queue (Master-first).

import { MASTER_PHONE_DIGITS } from './pairingModalHelpers.fp';

export interface PairingQueueSim {
  phoneDigits: string;
  role?: string;
  tier?: string;
  isPrimary?: boolean;
  status: string;
  pairingCode?: string | null;
  uptimeSeconds?: number;
  lastBackupAgeSeconds?: number | null;
  snapshotCreatedAt?: string | number | null;
  snapshotMtimeMs?: number | null;
  snapshotIntegrity?: 'VALID' | 'ROLLED_BACK' | 'CORRUPT';
  lastRollbackFrom?: string | null;
  failoverActive?: boolean;
}

export const PAIRING_CODE_TTL_SEC = 60;
export const PAIRING_REQUEST_COOLDOWN_MS = 15_000;

export function isMasterPairingSim(sim: PairingQueueSim): boolean {
  return (
    sim.isPrimary === true ||
    sim.phoneDigits === MASTER_PHONE_DIGITS ||
    sim.role?.toUpperCase() === 'MASTER' ||
    sim.role?.toUpperCase() === 'PRIMARY_MASTER' ||
    sim.tier === 'PRIMARY_MASTER_CLOSER'
  );
}

export function resolvePairingSlotIndex<T extends { readonly phoneDigits: string }>(
  sims: readonly T[],
  phoneDigits: string
): number {
  return sims.findIndex(s => s.phoneDigits === phoneDigits);
}

export function buildSequentialPairingQueue<T extends PairingQueueSim>(sims: readonly T[]): T[] {
  const needsPairing = sims.filter(
    s => s.status === 'NEEDS_PAIRING' || s.status === 'AUTH_EXPIRED'
  );
  return [...needsPairing].sort((a, b) => {
    const aMaster = isMasterPairingSim(a) ? 0 : 1;
    const bMaster = isMasterPairingSim(b) ? 0 : 1;
    if (aMaster !== bMaster) return aMaster - bMaster;
    return (
      resolvePairingSlotIndex(sims, a.phoneDigits) - resolvePairingSlotIndex(sims, b.phoneDigits)
    );
  });
}

export function formatPairingCountdown(remainingSec: number): string {
  const clamped = Math.max(0, Math.floor(remainingSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computePairingCooldown(
  lastRequestedAtMs: number | null,
  nowMs: number,
  cooldownMs: number = PAIRING_REQUEST_COOLDOWN_MS
): { active: boolean; remainingSec: number } {
  if (!lastRequestedAtMs) return { active: false, remainingSec: 0 };
  const elapsed = Math.max(0, nowMs - lastRequestedAtMs);
  if (elapsed >= cooldownMs) return { active: false, remainingSec: 0 };
  return {
    active: true,
    remainingSec: Math.ceil((cooldownMs - elapsed) / 1000),
  };
}
