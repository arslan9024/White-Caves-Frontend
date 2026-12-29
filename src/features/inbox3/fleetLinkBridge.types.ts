/**
 * @file fleetLinkBridge.types.ts
 * @description Typed Bridge contracts for TUI + GUI (Inbox3 & Fleet Control)
 * WhatsApp account linking and live online status (AEG-042 / AEG-106).
 */

export type FleetLinkTone = 'emerald' | 'amber' | 'rose' | 'slate';

export interface FleetHealthSimItem {
  readonly phoneDigits: string;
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
    readonly masterAccount?: FleetHealthSimItem | null;
    readonly pairingState?: {
      readonly masterNeedsPairing?: boolean;
      readonly masterPairingCode?: string | null;
    };
    readonly sims?: readonly FleetHealthSimItem[];
  };
}

export interface FleetPairTriggerResponse {
  readonly success?: boolean;
  readonly code?: string;
  readonly pairingCode?: string;
  readonly message?: string;
  readonly data?: {
    readonly pairingCode?: string | null;
    readonly status?: string;
  };
}

export interface FleetLinkSummary {
  readonly total: number;
  readonly online: number;
  readonly syncing: number;
  readonly needsPairing: number;
  readonly isLinkedOnline: boolean;
  readonly primaryPhoneDigits: string | null;
  readonly primaryLabel: string;
  readonly primaryPairingCode: string | null;
  readonly tone: FleetLinkTone;
}
