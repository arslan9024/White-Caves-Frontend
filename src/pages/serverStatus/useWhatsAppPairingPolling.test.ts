import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authFetch } from '../../utils/authFetch';
import { useWhatsAppPairingPolling } from './useWhatsAppPairingPolling';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

vi.mock('../../utils/authFetch', () => ({
  authFetch: vi.fn(),
}));

const mockedAuthFetch = vi.mocked(authFetch);

const MOCK_ACCOUNT = {
  id: '971553633595',
  phone: '+971553633595',
  phoneDigits: '971553633595',
  status: 'DISCONNECTED',
} as unknown as WhatsAppFleetAccount;

describe('useWhatsAppPairingPolling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockedAuthFetch.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('dispatches QR_RECEIVED -> SYNCING -> PAIRED during polling', async () => {
    const clearHandshakeTimeout = vi.fn();
    const dispatch = vi.fn();
    const onPaired = vi.fn();

    mockedAuthFetch
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ status: 'QR_READY', qr: 'mock-qr-payload' }),
      } as unknown as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ status: 'AUTHENTICATED' }),
      } as unknown as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ status: 'READY', connected: true, paired: true }),
      } as unknown as Response);

    const { rerender } = renderHook(
      ({ phase }: { phase: 'QR_READY' | 'SYNCING' }) =>
        useWhatsAppPairingPolling({
          account: MOCK_ACCOUNT,
          phase,
          clearHandshakeTimeout,
          dispatch,
          onPaired,
        }),
      { initialProps: { phase: 'QR_READY' } }
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2_000);
    });
    expect(clearHandshakeTimeout).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({ type: 'QR_RECEIVED', qr: 'mock-qr-payload' });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2_000);
    });
    expect(dispatch).toHaveBeenCalledWith({ type: 'SYNCING' });

    rerender({ phase: 'SYNCING' });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2_000);
    });
    expect(dispatch).toHaveBeenCalledWith({ type: 'PAIRED' });
    expect(onPaired).toHaveBeenCalledTimes(1);
  });
});
