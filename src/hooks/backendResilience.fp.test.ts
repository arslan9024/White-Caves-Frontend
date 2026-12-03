import { describe, expect, it } from 'vitest';
import {
  computeBackoffDelayMs,
  formatDubaiTimestamp,
  shouldEmitAlert,
} from './backendResilience.fp';

describe('backendResilience.fp', () => {
  it('computes exponential backoff 2s -> 4s -> 8s -> 16s -> 30s max with ±20% jitter', () => {
    expect(computeBackoffDelayMs(0, 2000, 30000, 0.2, () => 0.5)).toBe(2000);
    expect(computeBackoffDelayMs(1, 2000, 30000, 0.2, () => 0.5)).toBe(4000);
    expect(computeBackoffDelayMs(2, 2000, 30000, 0.2, () => 0.5)).toBe(8000);
    expect(computeBackoffDelayMs(3, 2000, 30000, 0.2, () => 0.5)).toBe(16000);
    expect(computeBackoffDelayMs(4, 2000, 30000, 0.2, () => 0.5)).toBe(30000);
    expect(computeBackoffDelayMs(5, 2000, 30000, 0.2, () => 0)).toBe(24000);
    expect(computeBackoffDelayMs(5, 2000, 30000, 0.2, () => 1)).toBe(36000);
  });

  it('suppresses duplicate outage alerts and emits recovery once', () => {
    expect(shouldEmitAlert('online', 'offline')).toBe('outage');
    expect(shouldEmitAlert('offline', 'degraded')).toBe('none');
    expect(shouldEmitAlert('degraded', 'offline')).toBe('none');
    expect(shouldEmitAlert('offline', 'online')).toBe('recovery');
    expect(shouldEmitAlert('online', 'online')).toBe('none');
  });

  it('formats Dubai timestamp or returns Never for null', () => {
    expect(formatDubaiTimestamp(null)).toBe('Never');
    expect(formatDubaiTimestamp(new Date('2026-12-03T16:00:00Z'))).toMatch(/\d{2}:\d{2}:\d{2}/);
  });
});
