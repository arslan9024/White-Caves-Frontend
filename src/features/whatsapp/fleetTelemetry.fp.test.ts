import { describe, it, expect } from 'vitest';
import { deriveSimHealthBadge, formatProbationRemaining } from './fleetTelemetry.fp';

describe('fleetTelemetry.fp', () => {
  it('formats remaining probation hours and minutes', () => {
    const now = Date.parse('2026-12-14T10:00:00.000Z');
    const ends = '2026-12-16T09:20:00.000Z';
    expect(formatProbationRemaining(ends, now)).toBe('47h 20m remaining');
    expect(formatProbationRemaining('2026-12-14T09:00:00.000Z', now)).toBe('Completed');
  });

  it('derives semantic health badges', () => {
    expect(deriveSimHealthBadge('UNDER_REVIEW', 80, true).label).toBe('UNDER REVIEW');
    expect(deriveSimHealthBadge('PROBATION', 90, true).label).toBe('PROBATION 2X');
    expect(deriveSimHealthBadge('READY', 95, true).label).toBe('Gen-1 OK');
    expect(deriveSimHealthBadge('READY', 95, false).label).toBe('No Snapshot');
  });
});
