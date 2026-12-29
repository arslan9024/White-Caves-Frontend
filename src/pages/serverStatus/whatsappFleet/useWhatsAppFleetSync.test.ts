import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWhatsAppFleetSync } from './useWhatsAppFleetSync';

const handlers: Record<string, (payload: unknown) => void> = {};

vi.mock('socket.io-client', () => ({
  io: () => ({
    on: (event: string, cb: (payload: unknown) => void) => {
      handlers[event] = cb;
    },
    disconnect: vi.fn(),
  }),
}));

describe('useWhatsAppFleetSync', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.keys(handlers).forEach(k => delete handlers[k]);
  });

  it('hydrates from /api/whatsapp/fleet/snapshot and ignores stale seq updates', async () => {
    const initialSnapshot = {
      seq: 5,
      generatedAt: '2026-12-17T00:00:00.000Z',
      totalSims: 1,
      readyCount: 1,
      pairingCount: 0,
      disconnectedCount: 0,
      bootQueue: { active: false, currentPhoneDigits: null, completed: 1, total: 1 },
      master: {
        phoneDigits: '971505760056',
        sessionId: 'session-971505760056',
        maskedMsisdn: '***0056',
        displayPhone: '***0056',
        label: 'Primary Master',
        role: 'MASTER',
        tier: 'PRIMARY_MASTER',
        roleTier: 'SOVEREIGN_MASTER',
        approvalStatus: 'APPROVED',
        status: 'READY',
        bootStage: 'READY',
        heartbeatAgeSec: 1,
        ramMb: 120,
        uptimeSec: 300,
        sentToday: 2,
        dailyLimit: 40,
        pacingMode: 'STANDARD',
        cooldownUntil: null,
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
      },
      secondaries: [],
      sims: [],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: initialSnapshot }),
      })
    );

    const { result } = renderHook(() => useWhatsAppFleetSync());
    await waitFor(() => expect(result.current.snapshot?.seq).toBe(5));

    act(() => {
      handlers['whatsapp:fleet:snapshot']?.({ ...initialSnapshot, seq: 3, readyCount: 0 });
    });
    expect(result.current.snapshot?.seq).toBe(5);
    expect(result.current.snapshot?.readyCount).toBe(1);

    act(() => {
      handlers['whatsapp:fleet:snapshot']?.({ ...initialSnapshot, seq: 6, readyCount: 1 });
    });
    expect(result.current.snapshot?.seq).toBe(6);

    // Simulate server restart: socket reconnects, localSeq resets, and post-restart seq=1 is accepted
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: { ...initialSnapshot, seq: 1 } }),
      })
    );
    await act(async () => {
      handlers['connect']?.();
    });
    expect(result.current.snapshot?.seq).toBe(1);
  });
});
