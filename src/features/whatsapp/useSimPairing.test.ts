import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSimPairing } from './useSimPairing';

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('useSimPairing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('transitions from CODE_READY -> LOGGING_IN -> READY during status polling', async () => {
    let call = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      call += 1;
      if (call === 1) {
        return jsonResponse({
          success: true,
          code: '1234-5678',
          expiresAt: new Date(Date.now() + 60_000).toISOString(),
        });
      }
      if (call === 2) {
        return jsonResponse({
          status: 'AUTHENTICATED',
          stage: 'AUTHENTICATED',
          stageMessage: 'Authenticating WhatsApp session...',
          progressPct: 60,
        });
      }
      if (call === 3) {
        return jsonResponse({
          status: 'SYNCING',
          stage: 'SYNCING',
          stageMessage: 'Syncing chats...',
          progressPct: 80,
        });
      }
      return jsonResponse({ status: 'READY', paired: true });
    });

    const { result } = renderHook(() => useSimPairing('971505110636', '+971505110636'));

    await act(async () => {
      await result.current.requestPairingCode(true, 'code');
    });

    expect(result.current.error).toBeNull();
    expect(result.current.phase).toBe('CODE_READY');
    expect(result.current.pairingCode).toBe('1234-5678');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000);
    });
    expect(result.current.phase).toBe('LOGGING_IN');
    expect(result.current.stage).toBe('AUTHENTICATED');
    expect(result.current.progressPct).toBe(60);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000);
    });
    expect(result.current.phase).toBe('LOGGING_IN');
    expect(result.current.stage).toBe('SYNCING');
    expect(result.current.progressPct).toBe(80);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000);
    });
    expect(result.current.phase).toBe('READY');
    expect(result.current.isLinked).toBe(true);
  });

  it('transitions from QR_READY -> LOGGING_IN (RECONNECT_VERIFY) -> READY (ONLINE)', async () => {
    let call = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      call += 1;
      if (call === 1) {
        return jsonResponse({ success: true, qr: 'mock-qr-payload' });
      }
      if (call === 2) {
        return jsonResponse({ status: 'RECONNECT_VERIFY' });
      }
      return jsonResponse({ status: 'ONLINE' });
    });

    const { result } = renderHook(() => useSimPairing('971553633595', '+971553633595'));

    await act(async () => {
      await result.current.requestPairingCode(true, 'qr');
    });

    expect(result.current.error).toBeNull();
    expect(result.current.phase).toBe('QR_READY');
    expect(result.current.qrCode).toBe('mock-qr-payload');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000);
    });
    expect(result.current.phase).toBe('LOGGING_IN');
    expect(result.current.stage).toBe('RECONNECT_VERIFY');
    expect(result.current.progressPct).toBe(90);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000);
    });
    expect(result.current.phase).toBe('READY');
    expect(result.current.isLinked).toBe(true);
  });
});
