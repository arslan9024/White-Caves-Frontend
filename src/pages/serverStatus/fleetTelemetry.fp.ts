/**
 * fleetTelemetry.fp.ts — Pure FP helpers for live fleet telemetry & recovery timeline.
 * AEG-042 (<350 lines) | AEG-046 (OOP/FP separation)
 */

export type FleetSimStatusDto =
  'READY' | 'INITIALIZING' | 'QR_READY' | 'AUTHENTICATING' | 'DISCONNECTED' | 'UNDER_REVIEW';

export type RecoveryTierEventDto =
  | 'LOCK_CLEANUP'
  | 'VAULT_RESTORE_GEN1'
  | 'VAULT_RESTORE_GEN2'
  | 'VAULT_RESTORE_GEN3'
  | 'STAGGERED_REBOOT'
  | 'RECOVERED'
  | 'FAILED';

export interface FleetSimHealthEntryDto {
  phoneDigits: string;
  maskedPhone: string;
  status: FleetSimStatusDto;
  curfewActive?: boolean;
  cooldownUntil: string | null;
  dailyOutboundCount: number;
  consecutiveErrors: number;
  healthScore: number;
  vault: {
    lastSnapshotAt: string | null;
    generationCount: number;
    checksumValid: boolean;
  };
}

export interface FleetHealthSnapshotDto {
  timestamp: string;
  generation: number;
  sims: FleetSimHealthEntryDto[];
}

export interface WhatsAppSessionRecoveryEventDto {
  phoneDigits: string;
  maskedPhone: string;
  tier: RecoveryTierEventDto;
  pairingGeneration: number;
  timestamp: string;
  detail?: string;
}

export interface VaultVerifyResultDto {
  phoneDigits: string;
  valid: boolean;
  generationsAvailable: string[];
  latestVerifiedAt: string | null;
  issues: string[];
}

export const MAX_RECOVERY_TIMELINE_ENTRIES = 50;

export function isNewerFleetSnapshot(incomingGen: number, currentGen: number): boolean {
  return Number.isFinite(incomingGen) && incomingGen > currentGen;
}

export function isNewerRecoveryEvent(incomingGen: number, currentGen: number): boolean {
  return Number.isFinite(incomingGen) && incomingGen > currentGen;
}

export function appendBoundedRecoveryEvent(
  existing: WhatsAppSessionRecoveryEventDto[],
  incoming: WhatsAppSessionRecoveryEventDto,
  maxEntries = MAX_RECOVERY_TIMELINE_ENTRIES
): WhatsAppSessionRecoveryEventDto[] {
  const next = [incoming, ...existing];
  return next.slice(0, maxEntries);
}

export function isSimUnderReview(phoneDigitsOrPhone: string): boolean {
  const digits = String(phoneDigitsOrPhone ?? '').replace(/\D/g, '');
  return digits.endsWith('6136');
}
