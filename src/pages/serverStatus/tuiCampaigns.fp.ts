import type { FleetSimStatus } from '../../features/whatsapp/types/fleet.types';

// src/pages/serverStatus/tuiCampaigns.fp.ts
export interface WhatsAppFleetAccount {
  id: string;
  label: string;
  phone: string;
  role: string;
  status: 'ONLINE' | 'PAIRED' | 'PAIRING' | 'OFFLINE' | FleetSimStatus;
  isCustom?: boolean;
  cooldownRemainingSeconds?: number;
  microBreakActive?: boolean;
  nextSendEtaSeconds?: number;
  lastHeartbeatMs?: number | null;
  consecutiveCleanSends?: number;
  recoveryThreshold?: number;
  nextEligibleAtMs?: number;
  vaultStatus?: {
    verifiedSnapshots: number;
    quarantinedCount: number;
    lastVerifiedAtMs: number | null;
  };
}

export interface PoolAccountDto {
  id?: string;
  displayName?: string;
  phoneNumber?: string;
  role?: string;
  isConnected?: boolean;
  engineStatus?: string;
  sessionDirExists?: boolean;
  cooldownRemainingSeconds?: number;
  microBreakActive?: boolean;
  nextSendEtaSeconds?: number;
  lastHeartbeatMs?: number | null;
  consecutiveCleanSends?: number;
  recoveryThreshold?: number;
  nextEligibleAtMs?: number;
  vaultStatus?: {
    verifiedSnapshots: number;
    quarantinedCount: number;
    lastVerifiedAtMs: number | null;
  };
}

export interface Dh2CampaignPart {
  id: string;
  partNumber: number;
  title: string;
  area: string;
  clusters: string;
  status: 'RUNNING' | 'PAUSED' | 'READY' | 'DRAFT';
  sentCount: number;
  queuedCount?: number;
  failedCount?: number;
  totalCount: number;
  nextSendEta?: string | null;
}

const CUSTOM_HUNTERS_KEY = 'wc_custom_whatsapp_hunters';
const DH2_PARTS_KEY = 'wc_dh2_campaign_parts';

export const INITIAL_DH2_PARTS: Dh2CampaignPart[] = [
  {
    id: 'dh2-part-1',
    partNumber: 1,
    title: 'Part 1 — DH2 Sheet Sync & Save (ICE_COLD Leads Only)',
    area: 'DAMAC Hills 2',
    clusters: 'Google Sheet Sync · Greetings Handled by Part 8',
    status: 'RUNNING',
    sentCount: 142,
    totalCount: 320,
  },
  {
    id: 'dh2-part-2',
    partNumber: 2,
    title: 'Part 2 — Vacant Villa Leasing Follow-Up',
    area: 'DAMAC Hills 2',
    clusters: 'Vardon · Juniper · Mimosa',
    status: 'PAUSED',
    sentCount: 48,
    totalCount: 180,
  },
  {
    id: 'dh2-part-3',
    partNumber: 3,
    title: 'Part 3 — Distressed & Off-Market Owner Ping',
    area: 'DAMAC Hills 2',
    clusters: 'Albizia · Amargo · Aster',
    status: 'DRAFT',
    sentCount: 0,
    totalCount: 210,
  },
  {
    id: 'dh2-part-6',
    partNumber: 6,
    title: 'Part 6 — Warm Tenant-to-Landlord Viewing Sync',
    area: 'DAMAC Hills 2',
    clusters: 'All 38 DH2 Clusters',
    status: 'RUNNING',
    sentCount: 89,
    totalCount: 150,
  },
  {
    id: 'dh2-part-7',
    partNumber: 7,
    title: 'Part 7 — Lead Gen (Imran 0554206562 & Master +971589969886 Sync)',
    area: 'DAMAC Hills 2',
    clusters: 'All 38 DH2 Clusters · Imran Chat Sync',
    status: 'RUNNING',
    sentCount: 0,
    totalCount: 148,
  },
  {
    id: 'dh2-part-8',
    partNumber: 8,
    title: 'Part 8 — Greetings Only (148 Pending DH2 Owner Leads)',
    area: 'DAMAC Hills 2',
    clusters: 'All 38 DH2 Clusters · Greetings Only',
    status: 'RUNNING',
    sentCount: 0,
    totalCount: 148,
  },
  {
    id: 'dh2-part-9',
    partNumber: 9,
    title: 'Part 9 — Availability Question (Rent or Sale)',
    area: 'DAMAC Hills 2',
    clusters: 'All 38 DH2 Clusters · Rent / Sale Qualification',
    status: 'PAUSED',
    sentCount: 0,
    totalCount: 148,
  },
  {
    id: 'dh2-part-10',
    partNumber: 10,
    title: 'Part 10 — Price & Budget Confirmation',
    area: 'DAMAC Hills 2',
    clusters: 'Asking Price (Landlord/Seller) · Budget (Tenant/Buyer)',
    status: 'PAUSED',
    sentCount: 0,
    totalCount: 0,
  },
];

export function mapPoolStatus(acc: PoolAccountDto): 'ONLINE' | 'PAIRED' | 'PAIRING' | 'OFFLINE' {
  if (acc.isConnected || acc.engineStatus === 'CONNECTED' || acc.engineStatus === 'READY') {
    return 'ONLINE';
  }
  if (
    acc.engineStatus === 'QR_PENDING' ||
    acc.engineStatus === 'AUTHENTICATING' ||
    acc.engineStatus === 'PAIRING_REQUIRED'
  ) {
    return 'PAIRING';
  }
  if (acc.sessionDirExists) {
    return 'PAIRED';
  }
  return 'OFFLINE';
}

export function loadCustomHunters(): WhatsAppFleetAccount[] {
  try {
    const raw = localStorage.getItem(CUSTOM_HUNTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WhatsAppFleetAccount[];
    return Array.isArray(parsed) ? parsed.map(h => ({ ...h, isCustom: true })) : [];
  } catch {
    return [];
  }
}

export function saveCustomHunters(hunters: WhatsAppFleetAccount[]): void {
  try {
    localStorage.setItem(CUSTOM_HUNTERS_KEY, JSON.stringify(hunters.filter(h => h.isCustom)));
  } catch {
    // ignore storage errors
  }
}

export function loadDh2Parts(): Dh2CampaignPart[] {
  try {
    const raw = localStorage.getItem(DH2_PARTS_KEY);
    if (!raw) return INITIAL_DH2_PARTS;
    const parsed = JSON.parse(raw) as Dh2CampaignPart[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_DH2_PARTS;
    const existingIds = new Set(parsed.map(p => p.id));
    const missing = INITIAL_DH2_PARTS.filter(p => !existingIds.has(p.id));
    return [...parsed, ...missing].sort((a, b) => a.partNumber - b.partNumber);
  } catch {
    return INITIAL_DH2_PARTS;
  }
}

export function saveDh2Parts(parts: Dh2CampaignPart[]): void {
  try {
    localStorage.setItem(DH2_PARTS_KEY, JSON.stringify(parts));
  } catch {
    // ignore storage errors
  }
}
