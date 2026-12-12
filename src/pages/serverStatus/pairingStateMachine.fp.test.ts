// src/pages/serverStatus/pairingStateMachine.fp.test.ts
import { describe, expect, it } from 'vitest';
import {
  INITIAL_PAIRING_STATE,
  canCancelPairing,
  transitionPairingState,
} from './pairingStateMachine.fp';

describe('pairingStateMachine.fp', () => {
  it('protects AUTHENTICATING_ON_PHONE from cancellation and new requests', () => {
    let state = transitionPairingState(INITIAL_PAIRING_STATE, { type: 'REQUEST_START' });
    state = transitionPairingState(state, { type: 'ARTIFACT_RECEIVED' });
    expect(state.phase).toBe('WAITING_SCAN');
    expect(canCancelPairing(state.phase)).toBe(true);

    state = transitionPairingState(state, { type: 'PHONE_AUTHENTICATING' });
    expect(state.phase).toBe('AUTHENTICATING_ON_PHONE');
    expect(canCancelPairing(state.phase)).toBe(false);

    // Polling or tab switch trying to restart must not disturb in-flight phone handshake
    const undisturbed = transitionPairingState(state, { type: 'REQUEST_START' });
    expect(undisturbed.phase).toBe('AUTHENTICATING_ON_PHONE');

    const ready = transitionPairingState(undisturbed, { type: 'READY' });
    expect(ready.phase).toBe('READY');
    expect(canCancelPairing(ready.phase)).toBe(false);
  });

  it('transitions to FAILED and allows controlled retry', () => {
    const failed = transitionPairingState(INITIAL_PAIRING_STATE, {
      type: 'FAIL',
      error: 'Too many attempts',
    });
    expect(failed.phase).toBe('FAILED');
    expect(failed.error).toBe('Too many attempts');

    const retried = transitionPairingState(failed, { type: 'REQUEST_START' });
    expect(retried.phase).toBe('REQUESTING');
    expect(retried.error).toBeNull();
  });
});
