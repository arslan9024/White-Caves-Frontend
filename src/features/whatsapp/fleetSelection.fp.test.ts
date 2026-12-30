// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/fleetSelection.fp.test.ts
// AEGIS V6.0 | Unit Tests for Master-Detail Selection & Auto-Focus
// ============================================================================

import { describe, expect, it } from 'vitest';
import type { FleetSim } from './types/fleet.types';
import {
  isSimAttentionStatus,
  resolveSelectedSimPhoneDigits,
  selectActiveInspectorSim,
} from './fleetSelection.fp';

const makeSim = (phoneDigits: string, status: FleetSim['status']): FleetSim => ({
  phoneDigits,
  phoneNumber: `+97150${phoneDigits}`,
  maskedPhone: `***${phoneDigits.slice(-4)}`,
  role: 'AGENT',
  label: `SIM ${phoneDigits.slice(-4)}`,
  status,
  deviceLinked: status === 'READY',
  threeWayVerified: status === 'READY',
  updatedAt: '2026-12-30T00:00:00.000Z',
});

describe('fleetSelection.fp', () => {
  it('auto-picks first DISCONNECTED or NEEDS_PAIRING SIM when none selected', () => {
    const sims = [
      makeSim('971505760056', 'READY'),
      makeSim('971505769886', 'DISCONNECTED'),
      makeSim('971505760636', 'NEEDS_PAIRING'),
    ];
    expect(resolveSelectedSimPhoneDigits(sims, null)).toBe('971505769886');
  });

  it('preserves current selection when it still exists in the list', () => {
    const sims = [makeSim('971505760056', 'READY'), makeSim('971505769886', 'DISCONNECTED')];
    expect(resolveSelectedSimPhoneDigits(sims, '971505760056')).toBe('971505760056');
  });

  it('falls back to first SIM when all SIMs are READY', () => {
    const sims = [makeSim('971505760056', 'READY'), makeSim('971505769886', 'READY')];
    expect(resolveSelectedSimPhoneDigits(sims, null)).toBe('971505760056');
  });

  it('returns null when sims list is empty', () => {
    expect(resolveSelectedSimPhoneDigits([], null)).toBeNull();
    expect(selectActiveInspectorSim([], null)).toBeNull();
  });

  it('identifies attention statuses accurately', () => {
    expect(isSimAttentionStatus('DISCONNECTED')).toBe(true);
    expect(isSimAttentionStatus('NEEDS_PAIRING')).toBe(true);
    expect(isSimAttentionStatus('READY')).toBe(false);
  });
});
