import { FLEET_PAIR_ENDPOINT_PREFIX, FLEET_PAIR_ENDPOINT_SUFFIX } from './fleetLinkSync.constants';
import type {
  FleetHealthPayload,
  FleetLinkSummary,
  FleetLinkTone,
  FleetPairTriggerResponse,
} from './fleetLinkBridge.types';

export type {
  FleetHealthPayload,
  FleetHealthSimItem,
  FleetLinkSummary,
  FleetLinkTone,
  FleetPairTriggerResponse,
} from './fleetLinkBridge.types';

export function buildFleetPairEndpoint(phoneDigits: string): string {
  const cleanPhoneDigits = encodeURIComponent(phoneDigits.trim());
  return `${FLEET_PAIR_ENDPOINT_PREFIX}/${cleanPhoneDigits}${FLEET_PAIR_ENDPOINT_SUFFIX}`;
}

export function extractPairingCodeFromResponse(
  response: FleetPairTriggerResponse | null | undefined
): string | null {
  const raw = response?.data?.pairingCode ?? response?.pairingCode ?? response?.code ?? null;
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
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

  const primary =
    payload?.data?.masterAccount ?? sims.find(s => s.isPrimaryMaster) ?? sims[0] ?? null;
  const isLinkedOnline = online > 0;
  const tone: FleetLinkTone = isLinkedOnline
    ? 'emerald'
    : needsPairing > 0
      ? 'amber'
      : total > 0
        ? 'rose'
        : 'slate';

  const primaryPairingCode =
    payload?.data?.pairingState?.masterPairingCode ?? primary?.pairingCode ?? null;

  return {
    total,
    online,
    syncing,
    needsPairing,
    isLinkedOnline,
    primaryPhoneDigits: primary?.phoneDigits ?? null,
    primaryLabel: primary?.label ?? 'Primary WhatsApp SIM',
    primaryPairingCode,
    tone,
  };
}
