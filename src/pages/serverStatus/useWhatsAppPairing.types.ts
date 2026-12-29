// src/pages/serverStatus/useWhatsAppPairing.types.ts (< 350 lines | AEG-042)
import type { PairingModalPhase } from '../../features/whatsapp/pairingMachine.fp';
import type { PairingTab } from './pairingModalHelpers.fp';

export interface FleetPairApiResponse {
  readonly success?: boolean;
  readonly accepted?: boolean;
  readonly inProgress?: boolean;
  readonly code?: string;
  readonly pairingCode?: string;
  readonly qr?: string;
  readonly qrCode?: string;
  readonly error?: string;
  readonly message?: string;
  readonly retryAfterSeconds?: number;
  readonly data?: {
    readonly code?: string;
    readonly pairingCode?: string;
    readonly qr?: string;
    readonly qrCode?: string;
    readonly status?: string;
    readonly message?: string;
  };
}

export interface SocketPairingPayload {
  readonly phoneDigits?: string;
  readonly code?: string;
  readonly pairingCode?: string;
}

export interface PairingStagePayload {
  readonly phoneDigits?: string;
  readonly sessionId?: string;
  readonly stage?: string;
  readonly progressPct?: number;
  readonly message?: string;
  readonly qrDataUrl?: string | null;
  readonly pairingCode?: string | null;
  readonly retryAfterSeconds?: number | null;
  readonly error?: string | null;
}

export type PairingMode = 'pair' | 'recover';

export interface UseWhatsAppPairingResult {
  readonly phase: PairingModalPhase;
  readonly mode: PairingMode;
  readonly setMode: (mode: PairingMode) => void;
  readonly activeTab: PairingTab;
  readonly setActiveTab: (tab: PairingTab) => void;
  readonly code: string | null;
  readonly qrDataUrl: string | null;
  readonly qrCountdown: number;
  readonly error: string | null;
  readonly retryAfterSeconds: number | null;
  readonly stage: string | null;
  readonly stageMessage: string | null;
  readonly progressPct: number;
  readonly maskedPhone: string;
  readonly retry: () => void;
  readonly purgeCacheAndRetry?: () => void;
  readonly handleClose: () => void;
}
