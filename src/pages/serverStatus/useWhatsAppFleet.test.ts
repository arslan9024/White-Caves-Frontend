// src/pages/serverStatus/useWhatsAppFleet.test.ts
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWhatsAppFleet } from './useWhatsAppFleet';
import { POST_RECONNECT_POLL_DELAYS_MS } from './whatsappFleet.constants';

const mockAuthFetch = vi.fn();
vi.mock('../../utils/authFetch', () => ({
  authFetch: (...args: unknown[]) => mockAuthFetch(...args),
}));

describe('useWhatsAppFleet', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockAuthFetch.mockReset();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads fleet accounts on mount and schedules post-reconnect polls after handleReconnectOne', async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          accounts: [
            {
              id: '971503869886',
              displayName: 'Hunter SIM 1',
              phoneNumber: '+971503869886',
              role: 'Hunter Outreach',
              status: 'AUTHENTICATING',
              cooldownRemainingSeconds: 120,
              microBreakActive: true,
              nextSendEtaSeconds: 360,
            },
          ],
        },
      }),
    });

    const { result } = renderHook(() => useWhatsAppFleet());
    await act(async () => {
      await Promise.resolve();
    });

    expect(mockAuthFetch).toHaveBeenCalledTimes(1);
    expect(result.current.allAccounts).toHaveLength(1);
    expect(result.current.allAccounts[0]?.status).toBe('OFFLINE');
    expect(result.current.allAccounts[0]?.cooldownRemainingSeconds).toBe(120);
    expect(result.current.allAccounts[0]?.microBreakActive).toBe(true);
    expect(result.current.allAccounts[0]?.nextSendEtaSeconds).toBe(360);

    await act(async () => {
      await result.current.handleReconnectOne(result.current.allAccounts[0]!);
    });

    // 1 initial mount + 1 POST reconnect + 1 immediate refreshFleet = 3 calls
    expect(mockAuthFetch).toHaveBeenCalledTimes(3);
    expect(mockAuthFetch).toHaveBeenNthCalledWith(
      2,
      '/api/whatsapp/fleet/971503869886/reconnect',
      expect.objectContaining({ method: 'POST' })
    );

    for (const delay of POST_RECONNECT_POLL_DELAYS_MS) {
      await act(async () => {
        vi.advanceTimersByTime(delay);
        await Promise.resolve();
      });
    }

    // 3 + 3 scheduled polls = 6 calls
    expect(mockAuthFetch).toHaveBeenCalledTimes(6);
  });

  it('schedules post-reconnect polls after handleReconnectAll', async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { accounts: [] } }),
    });

    const { result } = renderHook(() => useWhatsAppFleet());
    await act(async () => {
      await Promise.resolve();
    });

    await act(async () => {
      await result.current.handleReconnectAll();
    });

    expect(mockAuthFetch).toHaveBeenCalledTimes(3);
    expect(mockAuthFetch).toHaveBeenNthCalledWith(
      2,
      '/api/whatsapp/fleet/reconnect-all',
      expect.objectContaining({ method: 'POST' })
    );

    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await Promise.resolve();
    });

    expect(mockAuthFetch).toHaveBeenCalledTimes(6);
  });
});
