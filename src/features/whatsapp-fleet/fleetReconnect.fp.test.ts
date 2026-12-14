import { describe, it, expect } from 'vitest';
import { mapSimReconnectBadge, formatReconnectError } from './fleetReconnect.fp';

describe('fleetReconnect.fp', () => {
  it('maps PAIRED + disconnected socket to Stale Session — Reconnect / Re-Pair Required', () => {
    const badge = mapSimReconnectBadge('PAIRED', false);
    expect(badge.label).toBe('Stale Session — Reconnect / Re-Pair Required');
    expect(badge.tone).toBe('warning');
    expect(badge.canReconnect).toBe(true);
    expect(badge.requiresForceRePair).toBe(true);
  });

  it('disables reconnect while RECONNECTING', () => {
    const badge = mapSimReconnectBadge('RECONNECTING', false);
    expect(badge.canReconnect).toBe(false);
    expect(badge.tone).toBe('info');
  });

  it('formats unknown errors safely', () => {
    expect(formatReconnectError(new Error('Socket timeout'))).toBe('Socket timeout');
    expect(formatReconnectError(null)).toContain('Force Re-Pair');
  });
});
