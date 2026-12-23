import type { MaskedRegistryRow, RegistryTabId, TowerFloor } from './hq.types';

/**
 * AEG-043-P: Strict privacy masking on unit, plot, DEWA, and owner contacts by default.
 */
export function maskSensitiveIdentifier(raw: string, reveal = false): string {
  const trimmed = raw.trim();
  if (!trimmed) return '****';
  if (reveal) return trimmed;
  if (trimmed.length <= 4) return '****';
  return `${trimmed.slice(0, 2)}${'*'.repeat(Math.max(4, trimmed.length - 4))}${trimmed.slice(-2)}`;
}

export function formatAedCompact(amount: number): string {
  if (!Number.isFinite(amount)) return 'AED 0';
  if (amount >= 1_000_000) return `AED ${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `AED ${(amount / 1_000).toFixed(1)}K`;
  return `AED ${amount.toLocaleString('en-US')}`;
}

export function selectFloorByNumber(
  floors: readonly TowerFloor[],
  floorNumber: number
): TowerFloor {
  return floors.find(f => f.floorNumber === floorNumber) ?? floors[0];
}

export function buildMaskedRegistryRows(
  tab: RegistryTabId,
  revealSensitive: boolean
): MaskedRegistryRow[] {
  switch (tab) {
    case 'properties':
      return [
        {
          id: 'PROP-101',
          primaryLabel: 'DAMAC Hills 2 — Juniper Cluster',
          secondaryLabel: '3BR Townhouse · Vacant',
          status: 'VERIFIED',
          maskedDetail: `Unit ${maskSensitiveIdentifier('V-402-J', revealSensitive)} · DEWA ${maskSensitiveIdentifier('2094817263', revealSensitive)}`,
        },
        {
          id: 'PROP-102',
          primaryLabel: 'Business Bay — Executive Tower B',
          secondaryLabel: '2BR Apartment · Tenanted',
          status: 'ACTIVE',
          maskedDetail: `Plot ${maskSensitiveIdentifier('BB-8821-P', revealSensitive)} · DEWA ${maskSensitiveIdentifier('3019283746', revealSensitive)}`,
        },
      ];
    case 'stakeholders':
      return [
        {
          id: 'STK-201',
          primaryLabel: 'Al-Maktoum Portfolio Holdings',
          secondaryLabel: 'Institutional Landlord',
          status: 'CONFIDENTIAL',
          maskedDetail: `Contact ${maskSensitiveIdentifier('+971504498812', revealSensitive)}`,
        },
      ];
    case 'deals':
      return [
        {
          id: 'DEAL-301',
          primaryLabel: 'Marina Gate II — Secondary Sale',
          secondaryLabel: 'AED 3.45M · Form F Signed',
          status: 'ESCROW',
          maskedDetail: `Unit ${maskSensitiveIdentifier('MG2-2408', revealSensitive)}`,
        },
      ];
    default:
      return [
        {
          id: `${tab.toUpperCase()}-01`,
          primaryLabel: `Active ${tab} registry synchronized`,
          secondaryLabel: 'Level 2 DAG · White Caves HQ',
          status: 'ONLINE',
          maskedDetail: 'AEG-043-P Compliant',
        },
      ];
  }
}
