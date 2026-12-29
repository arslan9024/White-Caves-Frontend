import { describe, expect, it } from 'vitest';
import { resolveFleetDispatchBadge } from './fleetDispatchBadge.fp';

describe('fleetDispatchBadge.fp', () => {
  const activeGst = new Date('2026-12-18T06:00:00.000Z'); // 10:00 GST
  const breakGst = new Date('2026-12-18T10:00:00.000Z'); // 14:00 GST
  const nightGst = new Date('2026-12-18T18:30:00.000Z'); // 22:30 GST

  it('returns ONLINE · DISPATCHING when READY during active GST hours', () => {
    const badge = resolveFleetDispatchBadge({
      status: 'READY',
      phoneOrMasked: '***0056',
      now: activeGst,
    });
    expect(badge.mode).toBe('DISPATCHING');
    expect(badge.label).toBe('ONLINE · DISPATCHING');
    expect(badge.isLocked).toBe(false);
  });

  it('returns ONLINE · STANDBY (CURFEW) with 15:00 GST during midday break', () => {
    const badge = resolveFleetDispatchBadge({
      status: 'READY',
      phoneOrMasked: '***0056',
      now: breakGst,
    });
    expect(badge.mode).toBe('STANDBY_CURFEW');
    expect(badge.label).toBe('ONLINE · STANDBY (CURFEW)');
    expect(badge.nextWindowLabel).toBe('15:00 GST');
  });

  it('returns ONLINE · STANDBY (CURFEW) with 08:00 GST during night curfew', () => {
    const badge = resolveFleetDispatchBadge({
      status: 'READY',
      phoneOrMasked: '***0056',
      now: nightGst,
    });
    expect(badge.mode).toBe('STANDBY_CURFEW');
    expect(badge.nextWindowLabel).toBe('08:00 GST');
  });

  it('returns UNDER_REVIEW (LOCKED) for ***6136 even if status were READY', () => {
    const badge = resolveFleetDispatchBadge({
      status: 'READY',
      phoneOrMasked: '+971563616136',
      now: activeGst,
    });
    expect(badge.mode).toBe('UNDER_REVIEW');
    expect(badge.label).toBe('UNDER_REVIEW (LOCKED)');
    expect(badge.isLocked).toBe(true);
  });
});
