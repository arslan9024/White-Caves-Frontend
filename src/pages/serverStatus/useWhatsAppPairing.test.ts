// src/pages/serverStatus/useWhatsAppPairing.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWhatsAppPairing } from './useWhatsAppPairing';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

const mockAuthFetch = vi.fn();
vi.mock('../../utils/authFetch', () => ({
  authFetch: (...args: unknown[]) => mockAuthFetch(...args),
}));

type SocketHandler = (payload: unknown) => void;
const socketHandlers = new Map<string, SocketHandler[]>();
const mockSocket = {
  on: vi.fn((event: string, handler: SocketHandler) => {
    const list = socketHandlers.get(event) ?? [];
    list.push(handler);
    socketHandlers.set(event, list);
  }),
  off: vi.fn((event: string, handler: SocketHandler) => {
    const list = socketHandlers.get(event) ?? [];
    socketHandlers.set(
      event,
      list.filter(h => h !== handler)
    );
  }),
  disconnect: vi.fn(),
};

vi.mock('socket.io-client', () => ({
  io: () => mockSocket,
}));

const MOCK_ACCOUNT: WhatsAppFleetAccount = {
  id: 'sim-02-hunter',
  name: 'Hunter SIM 02',
  phone: '+971501234567',
  status: 'UNPAIRED',
  messagesSent: 0,
  messagesFailed: 0,
  dailyLimit: 100,
};

describe('useWhatsAppPairing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    socketHandlers.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('transitions to CODE_READY when REST returns code first', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: { code: '12345678' } }),
    });

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockAuthFetch).toHaveBeenCalledWith(
      '/api/whatsapp/fleet/sim-02-hunter/pair',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ method: 'code', forceFreshPair: true }),
      })
    );
    expect(result.current.phase).toBe('CODE_READY');
    expect(result.current.code).toBe('1234-5678');
    expect(result.current.maskedPhone).toBe('+971***4567');
  });

  it('transitions to CODE_READY when Socket.io whatsapp:pairing_code arrives first', async () => {
    mockAuthFetch.mockReturnValueOnce(new Promise(() => undefined));

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));
    expect(result.current.phase).toBe('PREPARING');

    act(() => {
      const handlers = socketHandlers.get('whatsapp:pairing_code') ?? [];
      for (const h of handlers) {
        h({ simId: 'sim-02-hunter', code: '87654321' });
      }
    });

    expect(result.current.phase).toBe('CODE_READY');
    expect(result.current.code).toBe('8765-4321');
  });

  it('transitions to FAILED after 15s handshake timeout', async () => {
    vi.useFakeTimers();
    mockAuthFetch.mockReturnValueOnce(new Promise(() => undefined));

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));
    expect(result.current.phase).toBe('PREPARING');

    act(() => {
      vi.advanceTimersByTime(15_000);
    });

    expect(result.current.phase).toBe('FAILED');
    expect(result.current.error).toContain('15s');
  });

  it('transitions to RATE_LIMITED on HTTP 429 with retryAfterSeconds', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({
        error: 'PairingRateLimitError',
        message: 'Too many pairing attempts',
        retryAfterSeconds: 45,
      }),
    });

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.phase).toBe('RATE_LIMITED');
    expect(result.current.retryAfterSeconds).toBe(45);
    expect(result.current.error).toBe('Too many pairing attempts');
  });
});
