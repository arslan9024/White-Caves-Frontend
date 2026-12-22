// src/components/WhatsApp/pairing/pairing.types.ts (< 350 lines | AEG-042)
export type PairingMethod = 'code' | 'qr';

export type PairingFlowStage =
  | 'RECOVERING'
  | 'IDLE'
  | 'REQUESTING'
  | 'CODE_READY'
  | 'QR_READY'
  | 'RATE_LIMITED'
  | 'UNDER_REVIEW'
  | 'ERROR'
  | 'PAIRED';

export interface PairingContextResponse {
  readonly status?: string;
  readonly sessionExists?: boolean;
  readonly activeStage?: string | null;
}

export interface PairingStatusResponse {
  readonly status?: string;
  readonly paired?: boolean;
}

export interface ReconnectResponse {
  readonly success?: boolean;
  readonly data?: {
    readonly mode?: string;
    readonly status?: string;
  };
}
