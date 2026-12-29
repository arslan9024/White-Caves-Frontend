// src/utils/whatsapp/pairingState.fp.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)

export type PairingPhase =
  | 'TEARDOWN'
  | 'INITIALIZING'
  | 'CODE_READY'
  | 'QR_READY'
  | 'LOGGING_IN'
  | 'READY'
  | 'RATE_LIMITED'
  | 'ERROR';

export type SimLinkStatus =
  'UNPAIRED' | 'LOGGED_OUT' | 'CONNECTED' | 'DISCONNECTED' | 'AUTH_EXPIRED' | 'UNDER_REVIEW';

export interface PairingCtaAction {
  readonly primaryLabel: 'Login' | 'Reconnect';
  readonly showRePair: boolean;
}

export interface PairingMachineState {
  readonly phase: PairingPhase;
  readonly code: string | null;
  readonly qr: string | null;
  readonly error: string | null;
  readonly retryAfterSeconds: number;
  readonly stage: string | null;
  readonly stageMessage: string | null;
  readonly progressPct: number;
}

export type PairingEvent =
  | { readonly type: 'START_TEARDOWN' }
  | { readonly type: 'START_INITIALIZING' }
  | { readonly type: 'CODE_RECEIVED'; readonly code: string }
  | { readonly type: 'QR_RECEIVED'; readonly qr: string }
  | {
      readonly type: 'LOGGING_IN';
      readonly stage?: string | null;
      readonly stageMessage?: string | null;
      readonly progressPct?: number;
    }
  | { readonly type: 'READY' }
  | { readonly type: 'RATE_LIMITED'; readonly retryAfterSeconds: number; readonly error: string }
  | { readonly type: 'HANDSHAKE_ERROR'; readonly error: string };

export const INITIAL_PAIRING_STATE: PairingMachineState = {
  phase: 'TEARDOWN',
  code: null,
  qr: null,
  error: null,
  retryAfterSeconds: 0,
  stage: null,
  stageMessage: null,
  progressPct: 0,
};

/**
 * Deterministic state transition reducer for WhatsApp pairing handshake.
 */
export function transitionPairingState(
  state: PairingMachineState,
  event: PairingEvent
): PairingMachineState {
  switch (event.type) {
    case 'START_TEARDOWN':
      return { ...INITIAL_PAIRING_STATE, phase: 'TEARDOWN' };
    case 'START_INITIALIZING':
      return { ...state, phase: 'INITIALIZING', error: null };
    case 'CODE_RECEIVED':
      return { ...state, phase: 'CODE_READY', code: event.code, qr: null, error: null };
    case 'QR_RECEIVED':
      return { ...state, phase: 'QR_READY', qr: event.qr, code: null, error: null };
    case 'LOGGING_IN':
      return {
        ...state,
        phase: 'LOGGING_IN',
        code: null,
        qr: null,
        error: null,
        stage: event.stage ?? 'AUTHENTICATED',
        stageMessage: event.stageMessage ?? 'Logging in & syncing WhatsApp session...',
        progressPct: event.progressPct ?? 75,
      };
    case 'READY':
      return {
        ...state,
        phase: 'READY',
        code: null,
        qr: null,
        error: null,
        stage: 'READY',
        stageMessage: 'WhatsApp Session Connected',
        progressPct: 100,
      };
    case 'RATE_LIMITED':
      return {
        ...state,
        phase: 'RATE_LIMITED',
        retryAfterSeconds: event.retryAfterSeconds,
        error: event.error,
      };
    case 'HANDSHAKE_ERROR':
      return { ...state, phase: 'ERROR', error: event.error };
  }
}

/**
 * Resolve CTA button labels based on SIM link status.
 */
export function resolvePairingCta(status: SimLinkStatus): PairingCtaAction {
  if (status === 'UNPAIRED' || status === 'LOGGED_OUT') {
    return { primaryLabel: 'Login', showRePair: false };
  }
  return { primaryLabel: 'Reconnect', showRePair: true };
}

/**
 * Mask phone number for UI display (AEG-043-P).
 */
export function maskWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '***';
  return `+${digits.slice(0, 3)} *** ${digits.slice(-4)}`;
}
