// src/features/whatsapp/pairingMachine.fp.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)

export type PairingModalPhase =
  | 'IDLE'
  | 'PREPARING'
  | 'CODE_READY'
  | 'QR_READY'
  | 'SYNCING'
  | 'PAIRED'
  | 'RATE_LIMITED'
  | 'FAILED';

export type SimConnectionStatus =
  'UNPAIRED' | 'LOGGED_OUT' | 'DISCONNECTED' | 'READY' | 'CONNECTED';

export interface PairingMachineState {
  readonly phase: PairingModalPhase;
  readonly code: string | null;
  readonly qr: string | null;
  readonly error: string | null;
  readonly retryAfterSeconds: number | null;
}

export type PairingMachineAction =
  | { type: 'RESET' }
  | { type: 'START_HANDSHAKE' }
  | { type: 'CODE_RECEIVED'; code: string }
  | { type: 'QR_RECEIVED'; qr: string }
  | { type: 'SYNCING' }
  | { type: 'PAIRED' }
  | { type: 'RATE_LIMITED'; message: string; retryAfterSeconds?: number }
  | { type: 'TICK_RATE_LIMIT' }
  | { type: 'FAIL'; message: string };

export const INITIAL_PAIRING_MACHINE_STATE: PairingMachineState = {
  phase: 'IDLE',
  code: null,
  qr: null,
  error: null,
  retryAfterSeconds: null,
};

export function pairingMachineReducer(
  state: PairingMachineState,
  action: PairingMachineAction
): PairingMachineState {
  switch (action.type) {
    case 'RESET':
      return INITIAL_PAIRING_MACHINE_STATE;
    case 'START_HANDSHAKE':
      return {
        phase: 'PREPARING',
        code: null,
        qr: null,
        error: null,
        retryAfterSeconds: null,
      };
    case 'CODE_RECEIVED':
      return {
        phase: 'CODE_READY',
        code: action.code,
        qr: null,
        error: null,
        retryAfterSeconds: null,
      };
    case 'QR_RECEIVED':
      return {
        phase: 'QR_READY',
        code: null,
        qr: action.qr,
        error: null,
        retryAfterSeconds: null,
      };
    case 'SYNCING':
      return {
        phase: 'SYNCING',
        code: null,
        qr: null,
        error: null,
        retryAfterSeconds: null,
      };
    case 'PAIRED':
      return {
        phase: 'PAIRED',
        code: null,
        qr: null,
        error: null,
        retryAfterSeconds: null,
      };
    case 'RATE_LIMITED':
      return {
        ...state,
        phase: 'RATE_LIMITED',
        error: action.message,
        retryAfterSeconds: action.retryAfterSeconds ?? 60,
      };
    case 'TICK_RATE_LIMIT': {
      if (
        state.phase !== 'RATE_LIMITED' ||
        state.retryAfterSeconds === null ||
        state.retryAfterSeconds <= 0
      ) {
        return state;
      }
      const nextSeconds = state.retryAfterSeconds - 1;
      if (nextSeconds <= 0) {
        return INITIAL_PAIRING_MACHINE_STATE;
      }
      const updatedError =
        state.error && /\bRetry after \d+s\b/i.test(state.error)
          ? state.error.replace(/\bRetry after \d+s\b/i, `Retry after ${nextSeconds}s`)
          : state.error;
      return {
        ...state,
        error: updatedError,
        retryAfterSeconds: nextSeconds,
      };
    }
    case 'FAIL':
      return {
        ...state,
        phase: 'FAILED',
        error: action.message,
      };
    default:
      return state;
  }
}

export interface SimActionButtons {
  readonly primaryLabel: 'Login' | 'Reconnect';
  readonly showRePair: boolean;
  readonly forceFreshPairOnPrimary: boolean;
}

/**
 * Resolve SIM action buttons:
 * - UNPAIRED / LOGGED_OUT -> "Login" (starts fresh pair immediately)
 * - Linked / Disconnected / Ready -> "Reconnect" + "Re-pair"
 */
export function resolveSimActionButtons(status: string): SimActionButtons {
  const normalized = String(status ?? '').toUpperCase();
  if (normalized === 'UNPAIRED' || normalized === 'LOGGED_OUT') {
    return {
      primaryLabel: 'Login',
      showRePair: false,
      forceFreshPairOnPrimary: true,
    };
  }
  return {
    primaryLabel: 'Reconnect',
    showRePair: true,
    forceFreshPairOnPrimary: false,
  };
}

/**
 * Mask phone number for UI display (AEG-043-P).
 */
export function maskPhoneDisplay(rawPhone: string): string {
  const digits = String(rawPhone ?? '').replace(/\D/g, '');
  if (digits.length < 6) return '***';
  return `+${digits.slice(0, 3)}***${digits.slice(-4)}`;
}
