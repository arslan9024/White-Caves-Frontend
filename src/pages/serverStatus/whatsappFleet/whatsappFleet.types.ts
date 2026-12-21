// src/pages/serverStatus/whatsappFleet/whatsappFleet.types.ts (< 350 lines | AEG-042, AEG-043-P)
import type { FleetSimApprovalStatus, FleetSimRoleTier } from './fleetRoles.types';

export type FleetSimStage =
  | 'READY'
  | 'CONNECTED'
  | 'AUTHENTICATED'
  | 'PAIRING'
  | 'SYNCING'
  | 'INITIALIZING'
  | 'RECOVERING'
  | 'NEEDS_PAIRING'
  | 'UNDER_REVIEW'
  | 'DISCONNECTED';

export interface VaultGenerationMeta {
  exists: boolean;
  sha256: string | null;
  createdAt: string | null;
}

export interface FleetSimVaultDTO {
  hasGolden: boolean;
  hasPrevious: boolean;
  hasLatest: boolean;
  generationCount: number;
  checksumValid: boolean;
  quarantined: boolean;
  quarantineReason: string | null;
  golden: VaultGenerationMeta;
  previous: VaultGenerationMeta;
  latest: VaultGenerationMeta;
}

export interface FleetSimSnapshotDTO {
  simIndex?: number;
  simId: string;
  sessionId: string;
  maskedMsisdn: string;
  displayPhone: string;
  label: string;
  role: 'MASTER' | 'SECONDARY';
  tier: 'PRIMARY_MASTER' | 'SECONDARY_SIM';
  roleTier?: FleetSimRoleTier;
  approvalStatus?: FleetSimApprovalStatus;
  status: FleetSimStage;
  bootStage: string;
  heartbeatAgeSec: number | null;
  ramMb: number | null;
  uptimeSec: number | null;
  sentToday: number;
  dailyLimit: number;
  pacingMode: string;
  cooldownUntil: string | null;
  retryAfterSeconds?: number | null;
  pairingCode: string | null;
  hasDiskProfile: boolean;
  hasSingletonLock: boolean;
  vault: FleetSimVaultDTO;
}

export interface FleetBootQueueDTO {
  active: boolean;
  currentSimId: string | null;
  completed: number;
  total: number;
}

export interface FleetSnapshotDTO {
  seq: number;
  generatedAt: string;
  totalSims: number;
  readyCount: number;
  pairingCount: number;
  disconnectedCount: number;
  bootQueue: FleetBootQueueDTO;
  accountsByKey?: Record<string, FleetSimSnapshotDTO>;
  masterKey?: string | null;
  secondaryKeys?: string[];
  master: FleetSimSnapshotDTO | null;
  secondaries: FleetSimSnapshotDTO[];
  sims: FleetSimSnapshotDTO[];
}
