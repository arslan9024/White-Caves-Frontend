// src/pages/serverStatus/pairingStateMachine.fp.ts
/**
 * Explicit finite state machine for WhatsApp QR & pairing-code lifecycle (AEG-046).
 * Prevents UI polling, countdown expiry, or modal close from disturbing an in-flight
 * phone handshake (AUTHENTICATING_ON_PHONE).
 */

export type PairingPhase =
  'IDLE' | 'REQUESTING' | 'WAITING_SCAN' | 'AUTHENTICATING_ON_PHONE' | 'READY' | 'FAILED';

export interface PairingMachineState {
  phase: PairingPhase;
  error: string | null;
  statusMsg: string | null;
}

export type PairingMachineEvent =
  | { type: 'RESET' }
  | { type: 'REQUEST_START'; message?: string }
  | { type: 'ARTIFACT_RECEIVED' }
  | { type: 'PHONE_AUTHENTICATING'; message?: string }
  | { type: 'READY' }
  | { type: 'FAIL'; error: string };

export const INITIAL_PAIRING_STATE: PairingMachineState = {
  phase: 'IDLE',
  error: null,
  statusMsg: null,
};

export function canCancelPairing(phase: PairingPhase): boolean {
  return phase !== 'AUTHENTICATING_ON_PHONE' && phase !== 'READY';
}

export function isHandshakeProtected(phase: PairingPhase): boolean {
  return phase === 'AUTHENTICATING_ON_PHONE' || phase === 'READY';
}

export function transitionPairingState(
  state: PairingMachineState,
  event: PairingMachineEvent
): PairingMachineState {
  switch (event.type) {
    case 'RESET':
      return INITIAL_PAIRING_STATE;
    case 'REQUEST_START':
      if (isHandshakeProtected(state.phase)) return state;
      return {
        phase: 'REQUESTING',
        error: null,
        statusMsg: event.message ?? 'Closing previous session & initializing fresh handshake...',
      };
    case 'ARTIFACT_RECEIVED':
      if (isHandshakeProtected(state.phase)) return state;
      return {
        phase: 'WAITING_SCAN',
        error: null,
        statusMsg: null,
      };
    case 'PHONE_AUTHENTICATING':
      if (state.phase === 'READY') return state;
      return {
        phase: 'AUTHENTICATING_ON_PHONE',
        error: null,
        statusMsg: event.message ?? 'Phone authenticated — saving linked-device session...',
      };
    case 'READY':
      return {
        phase: 'READY',
        error: null,
        statusMsg: null,
      };
    case 'FAIL':
      if (state.phase === 'READY') return state;
      return {
        phase: 'FAILED',
        error: event.error,
        statusMsg: null,
      };
  }
}
