import { beforeEach, describe, expect, it, vi } from 'vitest';

interface MockSocketInstance {
  auth: Record<string, unknown>;
  connected: boolean;
  listeners: Map<string, Set<(...args: unknown[]) => void>>;
  on: ReturnType<typeof vi.fn>;
  off: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  connect: ReturnType<typeof vi.fn>;
}

let createdSockets: MockSocketInstance[] = [];

vi.mock('socket.io-client', () => ({
  io: vi.fn((_url: string, opts?: { auth?: Record<string, unknown> }) => {
    const listeners = new Map<string, Set<(...args: unknown[]) => void>>();
    const instance: MockSocketInstance = {
      auth: opts?.auth ?? {},
      connected: true,
      listeners,
      on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(cb);
        return instance;
      }),
      off: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        listeners.get(event)?.delete(cb);
        return instance;
      }),
      disconnect: vi.fn(() => {
        instance.connected = false;
        return instance;
      }),
      connect: vi.fn(() => {
        instance.connected = true;
        return instance;
      }),
    };
    createdSockets.push(instance);
    return instance;
  }),
}));

import { io } from 'socket.io-client';
import socketService, {
  clearAllStoredAuthTokens,
  getActiveSocketAuthToken,
  subscribeSocketAuthToken,
  syncSocketAuthToken,
} from '../socketService';

describe('socketAuthSync & socketService auth synchronization', () => {
  beforeEach(() => {
    localStorage.clear();
    createdSockets = [];
    vi.clearAllMocks();
    socketService.disconnect();
    syncSocketAuthToken(null);
  });

  it('clearAllStoredAuthTokens removes wc_auth_token, token, and whitecaves_token', () => {
    localStorage.setItem('wc_auth_token', 'wc-jwt');
    localStorage.setItem('token', 'main-jwt');
    localStorage.setItem('token__expiry', String(Date.now() + 60_000));
    localStorage.setItem('whitecaves_token', 'legacy-jwt');

    clearAllStoredAuthTokens();

    expect(localStorage.getItem('wc_auth_token')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('token__expiry')).toBeNull();
    expect(localStorage.getItem('whitecaves_token')).toBeNull();
    expect(getActiveSocketAuthToken()).toBeNull();
  });

  it('subscribeSocketAuthToken notifies listeners on sync and stops after unsubscribe', () => {
    const seen: Array<string | null> = [];
    const unsubscribe = subscribeSocketAuthToken(token => {
      seen.push(token);
    });

    syncSocketAuthToken('jwt-alpha');
    syncSocketAuthToken('   ');
    unsubscribe();
    syncSocketAuthToken('jwt-beta');

    expect(seen).toEqual(['jwt-alpha', null]);
    expect(getActiveSocketAuthToken()).toBe('jwt-beta');
  });

  it('syncSocketAuthToken updates socket.auth in place, reconnects, and preserves listeners', () => {
    socketService.connect('jwt-initial');
    expect(io).toHaveBeenCalledTimes(1);
    const activeSocket = createdSockets[0];
    expect(activeSocket.auth).toEqual({ token: 'jwt-initial' });

    const messageHandler = vi.fn();
    socketService.onLindaMessage(messageHandler);
    expect(activeSocket.listeners.get('whatsapp:linda:message')?.has(messageHandler)).toBe(true);

    // Login / token refresh updates existing socket in-place without recreating io()
    syncSocketAuthToken('jwt-refreshed');

    expect(io).toHaveBeenCalledTimes(1);
    expect(activeSocket.auth).toEqual({ token: 'jwt-refreshed' });
    expect(activeSocket.disconnect).toHaveBeenCalledTimes(1);
    expect(activeSocket.connect).toHaveBeenCalledTimes(1);
    expect(activeSocket.listeners.get('whatsapp:linda:message')?.has(messageHandler)).toBe(true);
    expect(getActiveSocketAuthToken()).toBe('jwt-refreshed');

    // Logout clears tokens, resets socket.auth, disconnects without reconnecting
    localStorage.setItem('wc_auth_token', 'wc-jwt');
    localStorage.setItem('token', 'main-jwt');
    localStorage.setItem('whitecaves_token', 'legacy-jwt');

    clearAllStoredAuthTokens();
    syncSocketAuthToken(null);

    expect(activeSocket.auth).toEqual({});
    expect(activeSocket.disconnect).toHaveBeenCalledTimes(2);
    expect(activeSocket.connect).toHaveBeenCalledTimes(1);
    expect(getActiveSocketAuthToken()).toBeNull();
    expect(localStorage.getItem('wc_auth_token')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('whitecaves_token')).toBeNull();
  });

  it('preserves listeners registered before syncSocketAuthToken across logout and re-login', () => {
    socketService.connect('jwt-1');
    const activeSocket = createdSockets[0];
    const metaHandler = vi.fn();
    socketService.onMetaMessage(metaHandler);

    clearAllStoredAuthTokens();
    syncSocketAuthToken(null);
    expect(activeSocket.auth).toEqual({});

    syncSocketAuthToken('jwt-2');
    expect(activeSocket.auth).toEqual({ token: 'jwt-2' });
    expect(activeSocket.connect).toHaveBeenCalledTimes(1);
    expect(activeSocket.listeners.get('whatsapp:meta:message')?.has(metaHandler)).toBe(true);
  });

  it('REGRESSION: getActiveSocketAuthToken must pick up newly stored localStorage token on re-login after prior logout', () => {
    clearAllStoredAuthTokens();
    syncSocketAuthToken(null);
    expect(getActiveSocketAuthToken()).toBeNull();

    localStorage.setItem('token', 'jwt-relogin-after-logout');
    expect(getActiveSocketAuthToken()).toBe('jwt-relogin-after-logout');
  });
});
