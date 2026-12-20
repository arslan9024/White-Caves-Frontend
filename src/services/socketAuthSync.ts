/**
 * Authoritative in-memory Socket.io auth token sync & subscriber registry.
 * Decoupled from SocketService to satisfy AEG-042 (< 120 lines) and avoid
 * circular module dependencies across AuthSessionContext and fleet hooks.
 */

import { readStoredAuthToken, writeStoredAuthToken } from '../context/authToken.fp';
import { safeStorage } from '../utils/safeStorage';

export type SocketAuthTokenListener = (token: string | null) => void;
export type SocketServiceAuthHandler = (token: string | null) => void;

let currentToken: string | null | undefined = undefined;
const tokenListeners = new Set<SocketAuthTokenListener>();
let socketServiceAuthHandler: SocketServiceAuthHandler | null = null;

function normalizeAuthToken(token: string | null | undefined): string | null {
  return typeof token === 'string' && token.trim().length > 0 ? token : null;
}

export function registerSocketServiceAuthHandler(handler: SocketServiceAuthHandler): () => void {
  socketServiceAuthHandler = handler;
  return () => {
    if (socketServiceAuthHandler === handler) {
      socketServiceAuthHandler = null;
    }
  };
}

export function getActiveSocketAuthToken(): string | null {
  if (typeof currentToken === 'string' && currentToken.length > 0) {
    return currentToken;
  }
  return (
    normalizeAuthToken(safeStorage.get('token')) ??
    normalizeAuthToken(readStoredAuthToken()) ??
    normalizeAuthToken(safeStorage.get('whitecaves_token'))
  );
}

export function clearAllStoredAuthTokens(): void {
  currentToken = null;
  writeStoredAuthToken(null);
  safeStorage.remove('token');
  safeStorage.remove('whitecaves_token');
}

export function subscribeSocketAuthToken(listener: SocketAuthTokenListener): () => void {
  tokenListeners.add(listener);
  return () => {
    tokenListeners.delete(listener);
  };
}

export function notifySocketAuthToken(token: string | null): void {
  const normalized = normalizeAuthToken(token);
  for (const listener of [...tokenListeners]) {
    listener(normalized);
  }
}

export function syncSocketAuthToken(token: string | null): void {
  const normalized = normalizeAuthToken(token);
  currentToken = normalized;
  socketServiceAuthHandler?.(normalized);
  notifySocketAuthToken(normalized);
}
