import { describe, expect, it } from 'vitest';
import {
  buildFleetPairEndpoint,
  extractPairingCodeFromResponse,
  normalizeFleetHealthSnapshot,
} from './fleetLinkSync.fp';

describe('fleetLinkSync.fp', () => {
  it('marks fleet online when at least one SIM is READY', () => {
    const res = normalizeFleetHealthSnapshot({
      success: true,
      data: {
        summary: { total: 3, ready: 1, syncing: 1, needsPairing: 1 },
        sims: [
          {
            phoneDigits: '971505760056',
            label: 'Master SIM',
            status: 'READY',
            isPrimaryMaster: true,
          },
        ],
      },
    });
    expect(res.isLinkedOnline).toBe(true);
    expect(res.online).toBe(1);
    expect(res.total).toBe(3);
    expect(res.tone).toBe('emerald');
    expect(res.primaryPhoneDigits).toBe('971505760056');
    expect(res.primaryLabel).toBe('Master SIM');
  });

  it('surfaces pairing code and amber tone when primary SIM needs pairing', () => {
    const res = normalizeFleetHealthSnapshot({
      success: true,
      data: {
        summary: { total: 1, ready: 0, syncing: 0, needsPairing: 1 },
        masterAccount: {
          phoneDigits: '971505760056',
          label: 'Primary Master',
          status: 'NEEDS_PAIRING',
          isPrimaryMaster: true,
        },
        pairingState: {
          masterNeedsPairing: true,
          masterPairingCode: 'ABCD-1234',
        },
      },
    });
    expect(res.isLinkedOnline).toBe(false);
    expect(res.tone).toBe('amber');
    expect(res.primaryPhoneDigits).toBe('971505760056');
    expect(res.primaryPairingCode).toBe('ABCD-1234');
  });

  it('builds encoded pair endpoint and extracts pairing codes safely', () => {
    expect(buildFleetPairEndpoint('971505760056')).toBe('/api/whatsapp/fleet/971505760056/pair');
    expect(extractPairingCodeFromResponse({ data: { pairingCode: '1234-5678' } })).toBe(
      '1234-5678'
    );
    expect(extractPairingCodeFromResponse({ pairingCode: 'WXYZ-9999' })).toBe('WXYZ-9999');
    expect(extractPairingCodeFromResponse(null)).toBeNull();
  });

  it('handles empty or null payloads safely', () => {
    const res = normalizeFleetHealthSnapshot(null);
    expect(res.total).toBe(0);
    expect(res.online).toBe(0);
    expect(res.primaryPhoneDigits).toBeNull();
    expect(res.tone).toBe('slate');
  });
});
