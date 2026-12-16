// src/pages/serverStatus/sequentialPairingQueue.fp.ts
// Pure FP helpers for sequential 8-digit WhatsApp pairing queue (Master-first).

export interface PairingQueueSim {
  simId: string;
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
    sim.role?.toUpperCase() === 'MASTER' ||
    sim.tier === 'PRIMARY_MASTER_CLOSER'
  );
}

export function buildSequentialPairingQueue<T extends PairingQueueSim>(sims: readonly T[]): T[] {
  const needsPairing = sims.filter(
    s => s.status === 'NEEDS_PAIRING' || s.status === 'AUTH_EXPIRED'
  );
  const masters = needsPairing.filter(isMasterPairingSim);
  const pool = needsPairing.filter(s => !isMasterPairingSim(s));
  return [...masters, ...pool];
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
