// src/pages/serverStatus/fleetDeduplicator.fp.ts
// Pure functional E.164 normalization & deduplication for WhatsApp Fleet UI (AEG-042 / AEG-046)

export interface DeduplicatableUiSim {
  phoneDigits?: string;
  phoneE164?: string;
  phoneNumber?: string;
  phone?: string;
  status?: string;
}

const STATUS_PRIORITY: Record<string, number> = {
  READY: 5,
  CONNECTED: 5,
  AUTHENTICATED: 4,
  PAIRING: 3,
  INITIALIZING: 2,
  NEEDS_PAIRING: 1,
  DISCONNECTED: 0,
};

export function normalizePhoneToE164(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  if (digits.startsWith('05') && digits.length === 10) return `+971${digits.slice(1)}`;
  if (digits.startsWith('5') && digits.length === 9) return `+971${digits}`;
  return `+${digits}`;
}

export function deduplicateFleetSims<T extends DeduplicatableUiSim>(sims: readonly T[]): T[] {
  const byE164 = new Map<string, T>();

  for (const sim of sims) {
    const rawKey = sim.phoneE164 || sim.phoneNumber || sim.phone || sim.phoneDigits || '';
    const canonical = normalizePhoneToE164(rawKey);
    if (!canonical) continue;

    const existing = byE164.get(canonical);
    if (!existing) {
      byE164.set(canonical, { ...sim, phoneE164: canonical });
      continue;
    }

    const existingScore = STATUS_PRIORITY[String(existing.status ?? '').toUpperCase()] ?? 0;
    const candidateScore = STATUS_PRIORITY[String(sim.status ?? '').toUpperCase()] ?? 0;
    if (candidateScore > existingScore) {
      byE164.set(canonical, { ...sim, phoneE164: canonical });
    }
  }

  return Array.from(byE164.values());
}
