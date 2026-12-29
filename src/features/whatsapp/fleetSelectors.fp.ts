// ============================================================================
// FILE: src/features/whatsapp/fleetSelectors.fp.ts
// AEGIS V6.0 | Pure FP Fleet Ghost Filtering, Deduplication & Fresh-First Sorting
import { WHATSAPP_FLEET_API_ROUTES } from './whatsappFleetApi.constants';
// Governance: AEG-042 (< 350 lines), AEG-046 (Pure FP), AEG-043-P (Phone masking)
// ============================================================================

export interface FleetSimRow {
  id?: string;
  phoneDigits?: string;
  phone?: string;
  phoneNumber?: string;
  phoneE164?: string;
  maskedPhone?: string;
  status?: string;
  connectedAt?: string | number | null;
  lastEventAt?: number | null;
  updatedAt?: string | number | null;
  deviceLinked?: boolean;
  role?: string;
  label?: string;
  [key: string]: unknown;
}

const STATUS_SORT_RANK: Record<string, number> = {
  READY: 5,
  CONNECTED: 5,
  AUTHENTICATED: 4,
  SYNCING: 4,
  PAIRING: 3,
  INITIALIZING: 3,
  NEEDS_PAIRING: 2,
  DISCONNECTED: 1,
  UNDER_REVIEW: 0,
};

function getTimestampMs(value: string | number | null | undefined): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function resolvePhoneDigits(row: FleetSimRow): string {
  return String(row.phoneDigits ?? row.id ?? '').trim();
}

function resolvePhoneDisplay(row: FleetSimRow): string {
  return String(row.phone ?? row.maskedPhone ?? row.phoneNumber ?? row.phoneE164 ?? '').trim();
}

function resolvePhoneSuffix(row: FleetSimRow): string {
  const digits = resolvePhoneDisplay(row).replace(/\D/g, '');
  return digits.length >= 4 ? digits.slice(-4) : '';
}

/**
 * Filters out ***0000 ghost rows (unless actively INITIALIZING/PAIRING),
 * deduplicates by normalized phone suffix + phoneDigits using a Map,
 * and sorts fresh-first (most recently connected/updated READY SIM at index 0).
 */
export function selectSortedFleetRows<T extends FleetSimRow>(rows: readonly T[]): T[] {
  const deduped = new Map<string, T>();

  for (const row of rows) {
    const phoneDigits = resolvePhoneDigits(row);
    const status = String(row.status ?? '').toUpperCase();
    const phone = resolvePhoneDisplay(row);
    const isActivelyPairing = status === 'INITIALIZING' || status === 'PAIRING';

    if (!phoneDigits) continue;
    if (phone.endsWith('0000') && !isActivelyPairing) continue;

    const suffix = resolvePhoneSuffix(row);
    const dedupeKey = suffix ? `${suffix}:${phoneDigits}` : phoneDigits;

    const existing = deduped.get(dedupeKey);
    if (!existing) {
      deduped.set(dedupeKey, row);
      continue;
    }

    const existingRank = STATUS_SORT_RANK[String(existing.status ?? '').toUpperCase()] ?? 0;
    const candidateRank = STATUS_SORT_RANK[status] ?? 0;
    const existingTs = Math.max(
      getTimestampMs(existing.connectedAt),
      getTimestampMs(existing.lastEventAt),
      getTimestampMs(existing.updatedAt)
    );
    const candidateTs = Math.max(
      getTimestampMs(row.connectedAt),
      getTimestampMs(row.lastEventAt),
      getTimestampMs(row.updatedAt)
    );

    if (
      candidateRank > existingRank ||
      (candidateRank === existingRank && candidateTs > existingTs)
    ) {
      deduped.set(dedupeKey, row);
    }
  }

  return Array.from(deduped.values()).sort((a, b) => {
    const statusA = String(a.status ?? '').toUpperCase();
    const statusB = String(b.status ?? '').toUpperCase();
    const rankA = STATUS_SORT_RANK[statusA] ?? 0;
    const rankB = STATUS_SORT_RANK[statusB] ?? 0;

    if (rankA !== rankB) {
      return rankB - rankA;
    }

    const tsA = Math.max(
      getTimestampMs(a.connectedAt),
      getTimestampMs(a.lastEventAt),
      getTimestampMs(a.updatedAt)
    );
    const tsB = Math.max(
      getTimestampMs(b.connectedAt),
      getTimestampMs(b.lastEventAt),
      getTimestampMs(b.updatedAt)
    );

    if (tsA !== tsB) {
      return tsB - tsA;
    }

    return resolvePhoneDigits(a).localeCompare(resolvePhoneDigits(b));
  });
}

/**
 * Derives live Connected / Total telemetry directly from the deduplicated fleet rows.
 */
export function computeFleetTelemetry<T extends FleetSimRow>(
  rows: readonly T[]
): { connectedCount: number; totalCount: number } {
  const sorted = selectSortedFleetRows(rows);
  const connectedCount = sorted.filter(row => {
    const status = String(row.status ?? '').toUpperCase();
    return status === 'READY' || status === 'CONNECTED';
  }).length;
  return {
    connectedCount,
    totalCount: sorted.length,
  };
}

/**
 * Triggers live socket + MSISDN reconciliation on pairing modal close.
 */
export function reconcileSimOnClose(
  phoneDigits: string | null | undefined,
  fetcher: (url: string, init?: RequestInit) => Promise<unknown>,
  onPaired?: () => void
): void {
  if (!phoneDigits) return;
  void fetcher(WHATSAPP_FLEET_API_ROUTES.simReconcile(phoneDigits), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
    .then(() => onPaired?.())
    .catch(() => undefined);
}

export const formatSimDisplayLabel = (phoneDigits: string, slotIndex?: number): string => {
  if (typeof slotIndex === 'number' && slotIndex >= 0) {
    return `Slot #${slotIndex + 1}`;
  }
  const digits = phoneDigits.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `***${digits.slice(-4)}`;
  }
  return phoneDigits;
};
