import type { FleetLinkTone } from './fleetLinkSync.constants';

export interface FleetHealthSimItem {
  readonly simId: string;
  readonly label?: string;
  readonly status?: string;
  readonly isPrimaryMaster?: boolean;
  readonly pairingCode?: string | null;
}

export interface FleetHealthPayload {
  readonly success?: boolean;
  readonly data?: {
    readonly summary?: {
      readonly total?: number;
      readonly ready?: number;
      readonly syncing?: number;
      readonly needsPairing?: number;
    };
    readonly sims?: readonly FleetHealthSimItem[];
  };
}

export interface FleetLinkSummary {
  readonly total: number;
  readonly online: number;
  readonly syncing: number;
  readonly needsPairing: number;
  readonly isLinkedOnline: boolean;
  readonly primaryLabel: string;
  readonly primaryPairingCode: string | null;
  readonly tone: FleetLinkTone;
}

export function normalizeFleetHealthSnapshot(
  payload: FleetHealthPayload | null | undefined
): FleetLinkSummary {
  const summary = payload?.data?.summary;
  const sims = payload?.data?.sims ?? [];
  const total = summary?.total ?? sims.length;
  const online = summary?.ready ?? sims.filter(s => s.status === 'READY').length;
  const syncing = summary?.syncing ?? sims.filter(s => s.status === 'SYNCING').length;
  const needsPairing =
    summary?.needsPairing ?? sims.filter(s => s.status === 'NEEDS_PAIRING').length;

  const primary = sims.find(s => s.isPrimaryMaster) ?? sims[0];
  const isLinkedOnline = online > 0;
  const tone: FleetLinkTone = isLinkedOnline
    ? 'emerald'
    : needsPairing > 0
      ? 'amber'
      : total > 0
        ? 'rose'
        : 'slate';

  return {
    total,
    online,
    syncing,
    needsPairing,
    isLinkedOnline,
    primaryLabel: primary?.label ?? 'Primary WhatsApp SIM',
    primaryPairingCode: primary?.pairingCode ?? null,
    tone,
  };
}
