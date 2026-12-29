import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFleetRecoveryDiagnostics } from '../useFleetRecoveryDiagnostics';

type Listener = (payload: Record<string, unknown>) => void;

const listeners = new Map<string, Listener[]>();
const mockSocket = {
  on: vi.fn((event: string, cb: Listener) => {
    const list = listeners.get(event) ?? [];
    list.push(cb);
    listeners.set(event, list);
  }),
  off: vi.fn(),
  disconnect: vi.fn(),
};

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => mockSocket),
}));

function emitSocketEvent(event: string, payload: Record<string, unknown>) {
  for (const cb of listeners.get(event) ?? []) {
    cb(payload);
  }
}

describe('useFleetRecoveryDiagnostics', () => {
  beforeEach(() => {
    listeners.clear();
    vi.clearAllMocks();
  });

  it('captures masked diagnostic error on whatsapp:fleet_recovery_error and clears on READY', () => {
    const { result } = renderHook(() => useFleetRecoveryDiagnostics());
    expect(result.current.error).toBeNull();

    act(() => {
      emitSocketEvent('whatsapp:fleet_recovery_error', {
        sessionId: 'session-971505760056',
        maskedPhone: '***0056',
        errorCode: 'BROWSER_LAUNCH_FAILED',
        message: 'SingletonLock detected',
      });
    });

    expect(result.current.error).toEqual(
      expect.objectContaining({
        sessionId: 'session-971505760056',
        maskedPhone: '***0056',
        errorCode: 'BROWSER_LAUNCH_FAILED',
        message: 'SingletonLock detected',
      })
    );

    act(() => {
      emitSocketEvent('whatsapp:fleet_health', { status: 'READY' });
    });

    expect(result.current.error).toBeNull();
  });

  it('clears error when dismissError is called', () => {
    const { result } = renderHook(() => useFleetRecoveryDiagnostics());

    act(() => {
      emitSocketEvent('whatsapp:fleet_health', {
        status: 'FAILED',
        phoneDigits: '971589969886',
        maskedPhone: '***9886',
        errorDetail: 'Chromium exited unexpectedly',
      });
    });

    expect(result.current.error?.maskedPhone).toBe('***9886');

    act(() => {
      result.current.dismissError();
    });

    expect(result.current.error).toBeNull();
  });
});
