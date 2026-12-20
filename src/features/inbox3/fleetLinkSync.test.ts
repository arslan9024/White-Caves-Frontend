import { describe, expect, it } from 'vitest';
import { normalizeFleetHealthSnapshot } from './fleetLinkSync.fp';

describe('fleetLinkSync.fp', () => {
  it('marks fleet online when at least one SIM is READY', () => {
    const res = normalizeFleetHealthSnapshot({
      success: true,
      data: {
        summary: { total: 3, ready: 1, syncing: 1, needsPairing: 1 },
        sims: [{ simId: 'sim-1', label: 'Master SIM', status: 'READY', isPrimaryMaster: true }],
      },
    });
    expect(res.isLinkedOnline).toBe(true);
    expect(res.online).toBe(1);
    expect(res.total).toBe(3);
    expect(res.tone).toBe('emerald');
    expect(res.primaryLabel).toBe('Master SIM');
  });

  it('surfaces pairing code and amber tone when primary SIM needs pairing', () => {
    const res = normalizeFleetHealthSnapshot({
      success: true,
      data: {
        summary: { total: 1, ready: 0, syncing: 0, needsPairing: 1 },
        sims: [
          {
            simId: 'sim-1',
            label: 'Master SIM',
            status: 'NEEDS_PAIRING',
            isPrimaryMaster: true,
            pairingCode: 'ABCD-1234',
          },
        ],
      },
    });
    expect(res.isLinkedOnline).toBe(false);
    expect(res.tone).toBe('amber');
    expect(res.primaryPairingCode).toBe('ABCD-1234');
  });

  it('handles empty or null payloads safely', () => {
    const res = normalizeFleetHealthSnapshot(null);
    expect(res.total).toBe(0);
    expect(res.online).toBe(0);
    expect(res.tone).toBe('slate');
  });
});
