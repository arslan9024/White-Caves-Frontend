// src/pages/serverStatus/whatsappFleet/whatsappFleet.types.ts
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
  simId: string;
  sessionId: string;
  phoneE164: string;
  displayPhone: string;
  label: string;
  role: 'MASTER' | 'SECONDARY';
  tier: 'PRIMARY_MASTER' | 'SECONDARY_SIM';
  status: FleetSimStage;
  bootStage: string;
  heartbeatAgeSec: number | null;
  ramMb: number | null;
  uptimeSec: number | null;
  sentToday: number;
  dailyLimit: number;
  pacingMode: string;
  cooldownUntil: string | null;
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
  master: FleetSimSnapshotDTO | null;
  secondaries: FleetSimSnapshotDTO[];
  sims: FleetSimSnapshotDTO[];
}
