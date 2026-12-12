// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTelemetrySocket } from './useTelemetrySocket';
import type { TelemetryLogEntry } from './serverStatus.fp';

type SocketHandler = (...args: unknown[]) => void;

const mockSocketState = vi.hoisted(() => {
  const handlers = new Map<string, SocketHandler>();
  const socket = {
    on: vi.fn((event: string, cb: SocketHandler) => {
      handlers.set(event, cb);
      return socket;
    }),
    disconnect: vi.fn(),
  };
  const io = vi.fn(() => socket);
  return { handlers, socket, io };
});

vi.mock('socket.io-client', () => ({
  io: mockSocketState.io,
}));

vi.mock('../../config/constants', () => ({
  getApiUrl: vi.fn(() => 'http://localhost:5001/api'),
}));

describe('useTelemetrySocket', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSocketState.handlers.clear();
  });

  it('connects to /telemetry, tracks connection state, buffers logs, and clears logs', () => {
    const { result, unmount } = renderHook(() => useTelemetrySocket());

    expect(mockSocketState.io).toHaveBeenCalledWith('http://localhost:5001/telemetry', {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
    expect(result.current.socketConnected).toBe(false);
    expect(result.current.logs).toEqual([]);

    act(() => {
      mockSocketState.handlers.get('connect')?.();
    });
    expect(result.current.socketConnected).toBe(true);

    const historyEntry: TelemetryLogEntry = {
      timestamp: '2026-12-12T07:00:00.000Z',
      level: 'info',
      message: 'Booted',
    };
    const liveEntry: TelemetryLogEntry = {
      timestamp: '2026-12-12T07:01:00.000Z',
      level: 'warn',
      message: 'Latency spike',
    };

    act(() => {
      mockSocketState.handlers.get('telemetry:history')?.([historyEntry]);
      mockSocketState.handlers.get('telemetry:log')?.(liveEntry);
    });
    expect(result.current.logs).toEqual([historyEntry, liveEntry]);

    act(() => {
      result.current.clearLogs();
    });
    expect(result.current.logs).toEqual([]);

    act(() => {
      mockSocketState.handlers.get('disconnect')?.();
    });
    expect(result.current.socketConnected).toBe(false);

    unmount();
    expect(mockSocketState.socket.disconnect).toHaveBeenCalledTimes(1);
  });
});
