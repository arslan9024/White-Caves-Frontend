/**
 * primaryMasterCard.fp.ts — Pure helpers for PrimaryMasterAccountCard:
 * E.164 masking (AEG-043-P), 429 retryAfterSeconds (+15s buffer) cooldown,
 * Socket.io pairing code updates, and snapshot duration formatting.
 * AEG-042 (<320 lines) | AEG-043-P | AEG-046 (Pure FP)
 */

export const RATE_LIMIT_SAFETY_BUFFER_SEC = 15;

export function maskE164Phone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '***';
  return `***${digits.slice(-4)}`;
}

export function computeRateLimitLockoutUntilMs(
  retryAfterSeconds: number,
  nowMs: number = Date.now()
): number {
  const safeSec = Math.max(0, Math.ceil(retryAfterSeconds));
  return nowMs + (safeSec + RATE_LIMIT_SAFETY_BUFFER_SEC) * 1000;
}

export function applyPairingCodeEvent<
  T extends { readonly simId: string; readonly pairingCode?: string | null },
>(sims: readonly T[], simId: string, pairingCode: string): T[] {
  const tail = simId.replace(/\D/g, '').slice(-4);
  return sims.map(sim => {
    const simTail = sim.simId.replace(/\D/g, '').slice(-4);
    const matches = sim.simId === simId || (tail.length === 4 && simTail === tail);
    return matches ? { ...sim, pairingCode } : sim;
  });
}

export function resolveSnapshotAgeSeconds(sim?: {
  lastBackupAgeSeconds?: number | null;
  snapshotMtimeMs?: number | null;
  snapshotCreatedAt?: string | number | null;
}): number | null {
  if (!sim) return null;
  if (typeof sim.lastBackupAgeSeconds === 'number' && sim.lastBackupAgeSeconds >= 0) {
    return sim.lastBackupAgeSeconds;
  }
  if (typeof sim.snapshotMtimeMs === 'number' && sim.snapshotMtimeMs > 0) {
    return Math.max(0, Math.floor((Date.now() - sim.snapshotMtimeMs) / 1000));
  }
  if (sim.snapshotCreatedAt !== undefined && sim.snapshotCreatedAt !== null) {
    const ts =
      typeof sim.snapshotCreatedAt === 'number'
        ? sim.snapshotCreatedAt
        : Date.parse(String(sim.snapshotCreatedAt));
    if (!Number.isNaN(ts) && ts > 0) {
      return Math.max(0, Math.floor((Date.now() - ts) / 1000));
    }
  }
  return null;
}

export function formatDuration(seconds?: number | null): string {
  if (seconds === undefined || seconds === null || seconds < 0) return 'N/A';
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}
