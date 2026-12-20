import { CANONICAL_PORTS } from '../../shared/contracts/ports.constants';

export type BackendReadinessStatus = 'online' | 'restarting' | 'offline';

export interface HealthProbeOutcome {
  readonly ok: boolean;
  readonly httpStatus: number | null;
  readonly body: unknown;
  readonly latencyMs: number | null;
}

export interface ParsedHealthPayload {
  readonly ready: boolean;
  readonly restarting: boolean;
  readonly socketReady: boolean;
  readonly port: number;
  readonly retryAfterMs?: number;
}

export interface ReadinessState {
  readonly status: BackendReadinessStatus;
  readonly consecutiveFailures: number;
  readonly latencyMs: number | null;
  readonly port: number;
  readonly socketReady: boolean;
  readonly retryAfterMs: number;
  readonly lastCheckedAt: string | null;
  readonly lastReadyAt: string | null;
}

export const READINESS_DEFAULTS = {
  healthyPollMs: 15_000,
  restartingBaseMs: 1_000,
  maxBackoffMs: 15_000,
  offlineFailureThreshold: 3,
  requestTimeoutMs: 3_000,
  jitterRatio: 0.2,
} as const;

export function createInitialReadinessState(port: number = CANONICAL_PORTS.server): ReadinessState {
  return {
    status: 'restarting',
    consecutiveFailures: 0,
    latencyMs: null,
    port,
    socketReady: false,
    retryAfterMs: READINESS_DEFAULTS.restartingBaseMs,
    lastCheckedAt: null,
    lastReadyAt: null,
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function resolvePayloadPort(record: Record<string, unknown> | null, fallbackPort: number): number {
  const rawPort = record?.port;
  if (typeof rawPort === 'number' && Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535) {
    return rawPort;
  }
  return fallbackPort;
}

function resolveRetryAfterMs(record: Record<string, unknown> | null): number {
  const raw = Number(record?.retryAfterMs);
  if (Number.isFinite(raw) && raw > 0) {
    return raw;
  }
  return READINESS_DEFAULTS.restartingBaseMs;
}

export function parseHealthPayload(
  httpStatus: number | null,
  body: unknown,
  fallbackPort: number = CANONICAL_PORTS.server
): ParsedHealthPayload {
  const record = asRecord(body);
  const port = resolvePayloadPort(record, fallbackPort);
  const statusText = typeof record?.status === 'string' ? record.status : '';
  const isHealthyStatus = statusText === 'ready' || statusText === 'PASS' || statusText === 'OK';
  const isSocketReady = record?.socketReady !== false;

  if (httpStatus === 200 && isHealthyStatus && isSocketReady) {
    return {
      ready: true,
      restarting: false,
      socketReady: true,
      port,
    };
  }

  const isRestartingStatus = statusText === 'restarting' || statusText === 'starting';
  if (
    (httpStatus === 503 && isRestartingStatus) ||
    (httpStatus === 200 && isHealthyStatus && !isSocketReady)
  ) {
    return {
      ready: false,
      restarting: true,
      socketReady: false,
      port,
      retryAfterMs: resolveRetryAfterMs(record),
    };
  }

  return {
    ready: false,
    restarting: false,
    socketReady: false,
    port,
  };
}

export function reduceReadinessState(
  prev: ReadinessState,
  outcome: HealthProbeOutcome,
  nowIso: string
): ReadinessState {
  const parsed = parseHealthPayload(outcome.httpStatus, outcome.body, prev.port);

  if (parsed.ready) {
    return {
      ...prev,
      status: 'online',
      consecutiveFailures: 0,
      latencyMs: outcome.latencyMs,
      port: parsed.port,
      socketReady: true,
      retryAfterMs: READINESS_DEFAULTS.restartingBaseMs,
      lastCheckedAt: nowIso,
      lastReadyAt: nowIso,
    };
  }

  const nextFailures = prev.consecutiveFailures + 1;
  const nextStatus: BackendReadinessStatus =
    nextFailures >= READINESS_DEFAULTS.offlineFailureThreshold ? 'offline' : 'restarting';

  return {
    ...prev,
    status: nextStatus,
    consecutiveFailures: nextFailures,
    latencyMs: outcome.latencyMs,
    port: parsed.port,
    socketReady: false,
    retryAfterMs: parsed.restarting
      ? (parsed.retryAfterMs ?? READINESS_DEFAULTS.restartingBaseMs)
      : READINESS_DEFAULTS.restartingBaseMs,
    lastCheckedAt: nowIso,
  };
}

export function computeReadinessPollDelayMs(
  state: ReadinessState,
  randomFn: () => number = Math.random
): number {
  if (state.status === 'online') {
    return READINESS_DEFAULTS.healthyPollMs;
  }

  const baseMs = Math.max(
    READINESS_DEFAULTS.restartingBaseMs,
    state.retryAfterMs || READINESS_DEFAULTS.restartingBaseMs
  );
  const exponent = Math.max(0, state.consecutiveFailures - 1);
  const capped = Math.min(READINESS_DEFAULTS.maxBackoffMs, baseMs * Math.pow(2, exponent));
  const clampedRandom = Math.min(1, Math.max(0, randomFn()));
  const jitterFactor = 1 + (clampedRandom * 2 - 1) * READINESS_DEFAULTS.jitterRatio;
  return Math.max(100, Math.round(capped * jitterFactor));
}
