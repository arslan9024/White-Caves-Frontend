// ============================================================================
// FILE: src/utils/pairingModalResolver.fp.test.ts
// AEGIS V6.0 | Unit tests for pairingModalResolver.fp.ts
// ============================================================================

import { describe, it, expect } from 'vitest';
import {
  resolveModalFooterActions,
  resolvePairingModalState,
  isPairingStageInFlight,
} from './pairingModalResolver.fp';

describe('pairingModalResolver.fp', () => {
  it('resolves ONBOARDING for NEEDS_PAIRING, LOGGED_OUT, or !sessionExists', () => {
    const now = 1_700_000_000_000;
    expect(
      resolvePairingModalState({ status: 'NEEDS_PAIRING', sessionExists: true }, now).view
    ).toBe('ONBOARDING');
    expect(resolvePairingModalState({ status: 'LOGGED_OUT', sessionExists: true }, now).view).toBe(
      'ONBOARDING'
    );
    expect(resolvePairingModalState({ status: 'READY', sessionExists: false }, now).view).toBe(
      'ONBOARDING'
    );
  });

  it('resolves RECOVERY for DISCONNECTED, TIMEOUT, or stale heartbeat', () => {
    const now = 1_700_000_100_000;
    expect(
      resolvePairingModalState({ status: 'DISCONNECTED', sessionExists: true }, now).view
    ).toBe('RECOVERY');
    expect(resolvePairingModalState({ status: 'TIMEOUT', sessionExists: true }, now).view).toBe(
      'RECOVERY'
    );
    expect(
      resolvePairingModalState(
        { status: 'READY', sessionExists: true, lastHeartbeatAt: now - 90_000 },
        now
      ).view
    ).toBe('RECOVERY');
  });

  it('resolves HEALTH for READY/UNDER_REVIEW/COOLDOWN with fresh heartbeat', () => {
    const now = 1_700_000_100_000;
    expect(
      resolvePairingModalState(
        { status: 'READY', sessionExists: true, lastHeartbeatAt: now - 10_000 },
        now
      ).view
    ).toBe('HEALTH');
  });

  it('resolves footer actions for in-flight, completed, and idle states', () => {
    expect(isPairingStageInFlight('PAIRING')).toBe(true);
    expect(resolveModalFooterActions('ONBOARDING', 'PAIRING', false)).toEqual(['CANCEL_ABORT']);
    expect(resolveModalFooterActions('ONBOARDING', 'READY', true)).toEqual([
      'REJECT_UNLINK',
      'CONFIRM_SYNC',
    ]);
    expect(resolveModalFooterActions('HEALTH', null, false)).toEqual(['CLOSE']);
  });
});
