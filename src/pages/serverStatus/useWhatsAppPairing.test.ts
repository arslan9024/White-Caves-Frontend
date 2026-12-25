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

  const mockEmptyStatus = () =>
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ success: true, inProgress: false, stage: null, result: null }),
    });

  it('transitions to QR_READY when REST returns qr first on default qr tab', async () => {
    mockEmptyStatus();
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: { qr: 'mock-qr-payload' } }),
    });

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mockAuthFetch).toHaveBeenCalledWith(
      '/api/whatsapp/fleet/sim-02-hunter/pair',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ method: 'qr', phone: '+971501234567', forceFreshPair: true }),
      })
    );
    expect(result.current.phase).toBe('QR_READY');
    expect(result.current.qrDataUrl).toBe('mock-qr-payload');
    expect(result.current.maskedPhone).toBe('+971501234567');
  });

  it('transitions to CODE_READY when Socket.io whatsapp:pairing_code arrives first', async () => {
    mockEmptyStatus();
    mockAuthFetch.mockReturnValueOnce(new Promise(() => undefined));

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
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

  it('transitions to FAILED after 95s handshake timeout', async () => {
    vi.useFakeTimers();
    mockEmptyStatus();
    mockAuthFetch.mockReturnValueOnce(new Promise(() => undefined));

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(result.current.phase).toBe('PREPARING');

    act(() => {
      vi.advanceTimersByTime(95_000);
    });

    expect(result.current.phase).toBe('FAILED');
    expect(result.current.error).toContain('95s');
  });

  it('transitions to RATE_LIMITED on HTTP 429 with retryAfterSeconds', async () => {
    mockEmptyStatus();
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
      await Promise.resolve();
    });

    expect(result.current.phase).toBe('RATE_LIMITED');
    expect(result.current.retryAfterSeconds).toBe(45);
    expect(result.current.error).toBe('Too many pairing attempts');
  });

  it('hydrates active job from GET pairing-status without firing duplicate POST', async () => {
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        inProgress: true,
        stage: {
          simId: 'sim-02-hunter',
          stage: 'LAUNCHING_BROWSER',
          progressPct: 30,
          message: 'Launching headless browser...',
        },
      }),
    });

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mockAuthFetch).toHaveBeenCalledTimes(1);
    expect(mockAuthFetch).toHaveBeenCalledWith(
      '/api/whatsapp/fleet/sims/sim-02-hunter/pairing-status'
    );
    expect(result.current.phase).toBe('PREPARING');
    expect(result.current.stage).toBe('LAUNCHING_BROWSER');
    expect(result.current.progressPct).toBe(30);
  });

  it('updates stage and transitions to CODE_READY on whatsapp:session:stage', async () => {
    mockEmptyStatus();
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      status: 202,
      json: async () => ({ success: true, accepted: true, inProgress: true }),
    });

    const { result } = renderHook(() => useWhatsAppPairing(MOCK_ACCOUNT, vi.fn()));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    act(() => {
      const handlers = socketHandlers.get('whatsapp:session:stage') ?? [];
      for (const h of handlers) {
        h({
          simId: 'sim-02-hunter',
          stage: 'CODE_READY',
          progressPct: 85,
          pairingCode: '11223344',
        });
      }
    });

    expect(result.current.phase).toBe('CODE_READY');
    expect(result.current.code).toBe('1122-3344');
    expect(result.current.stage).toBe('CODE_READY');
  });
});
