// src/features/whatsapp/pairingMachine.fp.test.ts
import { describe, it, expect } from 'vitest';
import {
  INITIAL_PAIRING_MACHINE_STATE,
  pairingMachineReducer,
  resolveSimActionButtons,
  maskPhoneDisplay,
} from './pairingMachine.fp';

describe('pairingMachine.fp', () => {
  it('transitions IDLE -> PREPARING -> CODE_READY -> RATE_LIMITED', () => {
    const s1 = pairingMachineReducer(INITIAL_PAIRING_MACHINE_STATE, { type: 'START_HANDSHAKE' });
    expect(s1.phase).toBe('PREPARING');

    const s2 = pairingMachineReducer(s1, { type: 'CODE_RECEIVED', code: 'ABCD-1234' });
    expect(s2.phase).toBe('CODE_READY');
    expect(s2.code).toBe('ABCD-1234');

    const s3 = pairingMachineReducer(s2, {
      type: 'RATE_LIMITED',
      message: 'Too many attempts',
      retryAfterSeconds: 60,
    });
    expect(s3.phase).toBe('RATE_LIMITED');
    expect(s3.retryAfterSeconds).toBe(60);
  });

  it('resolves Login for UNPAIRED/LOGGED_OUT and Reconnect + Re-pair for linked', () => {
    expect(resolveSimActionButtons('UNPAIRED')).toEqual({
      primaryLabel: 'Login',
      showRePair: false,
      forceFreshPairOnPrimary: true,
    });
    expect(resolveSimActionButtons('READY')).toEqual({
      primaryLabel: 'Reconnect',
      showRePair: true,
      forceFreshPairOnPrimary: false,
    });
  });

  it('transitions QR_READY and CODE_READY -> SYNCING -> PAIRED and clears credentials', () => {
    const qrState = pairingMachineReducer(INITIAL_PAIRING_MACHINE_STATE, {
      type: 'QR_RECEIVED',
      qr: 'data:image/png;base64,abc',
    });
    expect(qrState.phase).toBe('QR_READY');

    const syncingFromQr = pairingMachineReducer(qrState, { type: 'SYNCING' });
    expect(syncingFromQr.phase).toBe('SYNCING');
    expect(syncingFromQr.qr).toBeNull();
    expect(syncingFromQr.code).toBeNull();

    const codeState = pairingMachineReducer(INITIAL_PAIRING_MACHINE_STATE, {
      type: 'CODE_RECEIVED',
      code: 'ABCD-1234',
    });
    const syncingFromCode = pairingMachineReducer(codeState, { type: 'SYNCING' });
    expect(syncingFromCode.phase).toBe('SYNCING');
    expect(syncingFromCode.code).toBeNull();

    const paired = pairingMachineReducer(syncingFromCode, { type: 'PAIRED' });
    expect(paired.phase).toBe('PAIRED');
  });

  it('masks phone numbers for UI display', () => {
    expect(maskPhoneDisplay('+971503869886')).toBe('+971***9886');
  });
});
