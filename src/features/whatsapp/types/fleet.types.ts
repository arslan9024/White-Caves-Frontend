// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/types/fleet.types.ts
// AEGIS V6.0 | Strict < 350 lines | Canonical WhatsApp Fleet Contracts
// ============================================================================

const FLEET_SIM_STATUSES = [
  'INITIALIZING',
  'PAIRING',
  'AUTHENTICATED',
  'SYNCING',
  'READY',
  'DISCONNECTED',
  'NEEDS_PAIRING',
  'UNDER_REVIEW',
  'COOLDOWN',
] as const;

export type FleetSimStatus = (typeof FLEET_SIM_STATUSES)[number];

export type FleetSimRole = 'MASTER' | 'CAPTAIN' | 'HUNTER' | 'AGENT';

export type FleetRoleFilter = 'ALL' | FleetSimRole;

export type FleetFilterTab =
  | 'ALL'
  | Extract<
      FleetSimStatus,
      'READY' | 'NEEDS_PAIRING' | 'COOLDOWN' | 'DISCONNECTED' | 'UNDER_REVIEW'
    >;

export interface FleetSim {
  readonly phoneDigits: string;
  readonly phoneNumber: string; // Canonical E.164 (e.g., "+971505760056")
  readonly maskedPhone: string; // AEG-043-P masked display (e.g., "***0056")
  readonly role: FleetSimRole;
  readonly label: string;
  readonly status: FleetSimStatus;
  readonly deviceLinked: boolean;
  readonly threeWayVerified: boolean;
  readonly healthScore?: number;
  readonly cooldownUntil?: string | null;
  readonly updatedAt: string;
}

export interface PairingStageEvent {
  readonly phoneDigits: string;
  readonly stage: FleetSimStatus;
  readonly pairingCode?: string;
  readonly progressPct: number;
  readonly message: string;
  readonly error?: string;
  readonly updatedAt: string;
}

export interface CreateFleetSimInput {
  readonly phoneDigits: string;
  readonly phoneNumber: string;
  readonly role: FleetSimRole;
  readonly label: string;
}

export type FleetSimMap = ReadonlyMap<string, FleetSim>;
