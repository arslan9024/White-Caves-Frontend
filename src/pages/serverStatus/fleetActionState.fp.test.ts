import { describe, it, expect } from 'vitest';
import { getFleetActionState } from './fleetActionState.fp';

describe('getFleetActionState', () => {
  it.each(['UNPAIRED', 'LOGGED_OUT', 'AUTH_FAILURE'] as const)(
    'maps %s to Login button and opens pairing modal on 8-digit code tab',
    status => {
      const state = getFleetActionState(status);
      expect(state.badgeLabel).toBe(status);
      expect(state.actionLabel).toBe('Login');
      expect(state.openPairingModal).toBe(true);
      expect(state.defaultPairingTab).toBe('code');
    }
  );

  it('reserves Reconnect strictly for DISCONNECTED sessions', () => {
    const state = getFleetActionState('DISCONNECTED');
    expect(state.badgeLabel).toBe('DISCONNECTED');
    expect(state.actionLabel).toBe('Reconnect');
    expect(state.openPairingModal).toBe(false);
  });

  it('returns no CTA for READY and UNDER_REVIEW', () => {
    expect(getFleetActionState('READY').actionLabel).toBeNull();
    expect(getFleetActionState('UNDER_REVIEW').actionLabel).toBeNull();
  });
});
