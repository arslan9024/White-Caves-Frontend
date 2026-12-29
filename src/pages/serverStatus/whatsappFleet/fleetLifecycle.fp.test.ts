// src/pages/serverStatus/whatsappFleet/fleetLifecycle.fp.test.ts
import { describe, expect, it } from 'vitest';
import type { FleetSimSnapshotDTO } from './whatsappFleet.types';
import {
  computeCooldownRemainingSeconds,
  computeFleetSummaryStats,
  filterFleetSims,
  formatCooldownMmSs,
  resolveSimPairButtonLabel,
  resolveSimRecoverButtonLabel,
  shouldAcceptFleetUpdate,
} from './fleetLifecycle.fp';

function makeSim(overrides: Partial<FleetSimSnapshotDTO> = {}): FleetSimSnapshotDTO {
  return {
    phoneDigits: '971501234567',
    sessionId: 'session-971501234567',
    maskedMsisdn: '+97150***1234',
    displayPhone: '+97150***1234',
    label: 'Line 1',
    role: 'SECONDARY',
    tier: 'SECONDARY_SIM',
    status: 'READY',
    bootStage: 'READY',
    heartbeatAgeSec: 2,
    ramMb: 120,
    uptimeSec: 300,
    sentToday: 5,
    dailyLimit: 50,
    pacingMode: 'NORMAL',
    cooldownUntil: null,
    retryAfterSeconds: null,
    pairingCode: null,
    hasDiskProfile: true,
    hasSingletonLock: false,
    vault: {
      hasGolden: true,
      hasPrevious: false,
      hasLatest: true,
      generationCount: 2,
      checksumValid: true,
      quarantined: false,
      quarantineReason: null,
      golden: { exists: true, sha256: 'abc', createdAt: null },
      previous: { exists: false, sha256: null, createdAt: null },
      latest: { exists: true, sha256: 'def', createdAt: null },
    },
    ...overrides,
  };
}

describe('fleetLifecycle.fp', () => {
  it('enforces monotonic seq guard', () => {
    expect(shouldAcceptFleetUpdate(0, 1)).toBe(true);
    expect(shouldAcceptFleetUpdate(5, 5)).toBe(false);
    expect(shouldAcceptFleetUpdate(5, 4)).toBe(false);
    expect(shouldAcceptFleetUpdate(5, null)).toBe(false);
    expect(shouldAcceptFleetUpdate(5, Number.NaN)).toBe(false);
  });

  it('formats cooldown seconds as MM:SS', () => {
    expect(formatCooldownMmSs(0)).toBe('00:00');
    expect(formatCooldownMmSs(9)).toBe('00:09');
    expect(formatCooldownMmSs(65)).toBe('01:05');
    expect(formatCooldownMmSs(-10)).toBe('00:00');
    expect(formatCooldownMmSs(Number.NaN)).toBe('00:00');
  });

  it('computes cooldown remaining seconds from retryAfterSeconds or cooldownUntil', () => {
    const now = 1_700_000_000_000;
    expect(computeCooldownRemainingSeconds(makeSim({ retryAfterSeconds: 42 }), now)).toBe(42);
    expect(
      computeCooldownRemainingSeconds(
        makeSim({ cooldownUntil: new Date(now + 90_000).toISOString() }),
        now
      )
    ).toBe(90);
    expect(computeCooldownRemainingSeconds(makeSim(), now)).toBe(0);
  });

  it('computes fleet summary stats accurately', () => {
    const now = 1_700_000_000_000;
    const sims = [
      makeSim({ phoneDigits: '971500000001', status: 'READY' }),
      makeSim({ phoneDigits: '971500000002', status: 'CONNECTED' }),
      makeSim({ phoneDigits: '971500000003', status: 'PAIRING' }),
      makeSim({ phoneDigits: '971500000004', status: 'NEEDS_PAIRING' }),
      makeSim({ phoneDigits: '971500000005', status: 'DISCONNECTED' }),
      makeSim({ phoneDigits: '971500000006', status: 'DISCONNECTED', retryAfterSeconds: 30 }),
    ];

    expect(computeFleetSummaryStats(sims, now)).toEqual({
      readyCount: 2,
      pairingCount: 1,
      cooldownCount: 1,
      offlineCount: 2,
      needsPairingCount: 1,
    });
  });

  it('filters sims by active filter pill', () => {
    const now = 1_700_000_000_000;
    const sims = [
      makeSim({ phoneDigits: '971500000001', status: 'READY' }),
      makeSim({ phoneDigits: '971500000002', status: 'NEEDS_PAIRING' }),
      makeSim({ phoneDigits: '971500000003', status: 'DISCONNECTED', retryAfterSeconds: 45 }),
    ];

    expect(filterFleetSims(sims, 'ALL', now)).toHaveLength(3);
    expect(filterFleetSims(sims, 'READY', now).map(s => s.phoneDigits)).toEqual(['971500000001']);
    expect(filterFleetSims(sims, 'NEEDS_PAIRING', now).map(s => s.phoneDigits)).toEqual([
      '971500000002',
    ]);
    expect(filterFleetSims(sims, 'COOLDOWN', now).map(s => s.phoneDigits)).toEqual([
      '971500000003',
    ]);
  });

  it('resolves deterministic pair and recover button labels', () => {
    expect(resolveSimPairButtonLabel(makeSim({ status: 'PAIRING' }))).toBe('PAIRING...');
    expect(resolveSimPairButtonLabel(makeSim({ status: 'READY' }))).toBe('RE-PAIR');
    expect(resolveSimPairButtonLabel(makeSim({ status: 'DISCONNECTED' }))).toBe('PAIR');

    expect(resolveSimRecoverButtonLabel(makeSim({ status: 'READY' }))).toBe('SYNC VAULT');
    expect(resolveSimRecoverButtonLabel(makeSim({ status: 'DISCONNECTED' }))).toBe('RECOVER');
  });
});
