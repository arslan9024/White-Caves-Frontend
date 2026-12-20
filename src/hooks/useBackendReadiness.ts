import { useSyncExternalStore } from 'react';
import { API_ENDPOINTS, CANONICAL_PORTS } from '../../shared/contracts/ports.constants';
import { buildApiEndpointUrl } from '../../shared/contracts/networkConfig.fp';
import { Config } from '../config/constants';
import socketService, { type SocketStatus } from '../services/socketService';
import {
  READINESS_DEFAULTS,
  computeReadinessPollDelayMs,
  createInitialReadinessState,
  reduceReadinessState,
  type HealthProbeOutcome,
  type ReadinessState,
} from '../utils/serverReadiness.fp';

export interface BackendReadinessHookValue {
  readonly status: ReadinessState['status'];
  readonly latencyMs: number | null;
  readonly port: number;
  readonly socketReady: boolean;
  readonly consecutiveFailures: number;
  readonly lastCheckedAt: string | null;
  readonly lastReadyAt: string | null;
  readonly socketStatus: SocketStatus;
  readonly retryNow: () => void;
}

const listeners = new Set<() => void>();
let currentState: ReadinessState = createInitialReadinessState(CANONICAL_PORTS.server);
let currentSocketStatus: SocketStatus = socketService?.getStatus?.() ?? 'disconnected';
let pollTimerId: ReturnType<typeof setTimeout> | null = null;
let inFlightProbe: Promise<void> | null = null;
let unsubscribeSocket: (() => void) | null = null;
let isStarted = false;
let epoch = 0;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function clearPollTimer(): void {
  if (pollTimerId !== null) {
    clearTimeout(pollTimerId);
    pollTimerId = null;
  }
}

function scheduleNextPoll(expectedEpoch: number): void {
  clearPollTimer();
  if (!isStarted || listeners.size === 0 || expectedEpoch !== epoch) {
    return;
  }
  const delayMs = computeReadinessPollDelayMs(currentState);
  pollTimerId = setTimeout(() => {
    pollTimerId = null;
    if (isStarted && listeners.size > 0 && expectedEpoch === epoch) {
      void runProbe();
    }
  }, delayMs);
}

async function fetchHealthOutcome(): Promise<HealthProbeOutcome> {
  if (typeof globalThis.fetch !== 'function') {
    return { ok: false, httpStatus: null, body: null, latencyMs: null };
  }

  const endpointUrl = buildApiEndpointUrl(API_ENDPOINTS.health, Config.API_URL);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), READINESS_DEFAULTS.requestTimeoutMs)
    : null;
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  try {
    const response = await globalThis.fetch(endpointUrl, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'include',
      ...(controller ? { signal: controller.signal } : {}),
    });

    if (!response) {
      return { ok: false, httpStatus: null, body: null, latencyMs: null };
    }

    const finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const latencyMs = Math.max(0, Math.round(finishedAt - startedAt));
    const body = await response.json().catch(() => null);

    return {
      ok: response.ok,
      httpStatus: response.status,
      body,
      latencyMs,
    };
  } catch {
    return { ok: false, httpStatus: null, body: null, latencyMs: null };
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
  }
}

function runProbe(): Promise<void> {
  if (inFlightProbe) {
    return inFlightProbe;
  }

  const probeEpoch = epoch;
  const probe = (async () => {
    const outcome = await fetchHealthOutcome();
    if (probeEpoch !== epoch) {
      return;
    }
    currentState = reduceReadinessState(currentState, outcome, new Date().toISOString());
    notifyListeners();
    scheduleNextPoll(probeEpoch);
  })().finally(() => {
    if (inFlightProbe === probe) {
      inFlightProbe = null;
    }
  });

  inFlightProbe = probe;
  return probe;
}

function ensureStarted(): void {
  if (isStarted) return;
  isStarted = true;

  if (!unsubscribeSocket && typeof socketService?.onStatusChange === 'function') {
    currentSocketStatus = socketService?.getStatus?.() ?? 'disconnected';
    unsubscribeSocket = socketService.onStatusChange(nextStatus => {
      currentSocketStatus = nextStatus;
      if (nextStatus === 'error' && currentState.status === 'online' && isStarted) {
        clearPollTimer();
        void runProbe();
      }
    });
  }

  void runProbe();
}

function stopIfIdle(): void {
  if (listeners.size > 0) return;
  isStarted = false;
  clearPollTimer();
  if (unsubscribeSocket) {
    unsubscribeSocket();
    unsubscribeSocket = null;
  }
}

export function retryBackendReadinessNow(): void {
  clearPollTimer();
  if (!isStarted && listeners.size > 0) {
    ensureStarted();
    return;
  }
  void runProbe();
}

export function getBackendReadinessSnapshot(): ReadinessState {
  return currentState;
}

export function subscribeBackendReadiness(listener: () => void): () => void {
  listeners.add(listener);
  ensureStarted();
  return () => {
    listeners.delete(listener);
    stopIfIdle();
  };
}

export function __resetBackendReadinessForTests(): void {
  epoch += 1;
  isStarted = false;
  clearPollTimer();
  inFlightProbe = null;
  listeners.clear();
  if (unsubscribeSocket) {
    unsubscribeSocket();
    unsubscribeSocket = null;
  }
  currentState = createInitialReadinessState(CANONICAL_PORTS.server);
  currentSocketStatus = socketService?.getStatus?.() ?? 'disconnected';
}

export function useBackendReadiness(): BackendReadinessHookValue {
  const snapshot = useSyncExternalStore(
    subscribeBackendReadiness,
    getBackendReadinessSnapshot,
    getBackendReadinessSnapshot
  );

  return {
    status: snapshot.status,
    latencyMs: snapshot.latencyMs,
    port: snapshot.port,
    socketReady: snapshot.socketReady,
    consecutiveFailures: snapshot.consecutiveFailures,
    lastCheckedAt: snapshot.lastCheckedAt,
    lastReadyAt: snapshot.lastReadyAt,
    socketStatus: currentSocketStatus,
    retryNow: retryBackendReadinessNow,
  };
}
