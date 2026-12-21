import type {
  PostPairingFleetEvent,
  PostPairingLifecycleState,
  PostPairingLifecycleStatus,
} from './postPairingLifecycle.types';

const CONNECTED_STATUSES = new Set(['CONNECTED', 'READY']);

export function normalizeLifecycleStatus(
  rawStatus?: string | null,
  rawStage?: string | null
): PostPairingLifecycleStatus {
  const candidate = String(rawStatus ?? rawStage ?? '')
    .trim()
    .toUpperCase();
  if (candidate === 'READY') return 'READY';
  if (candidate === 'CONNECTED' || candidate === 'AUTHENTICATED') return 'CONNECTED';
  if (
    candidate === 'PAIRING' ||
    candidate === 'CLEANING_LOCKS' ||
    candidate === 'LAUNCHING_BROWSER' ||
    candidate === 'LOADING_WA_WEB' ||
    candidate === 'REQUESTING_CODE' ||
    candidate === 'QR_READY'
  ) {
    return 'PAIRING';
  }
  if (candidate === 'UNDER_REVIEW') return 'UNDER_REVIEW';
  if (candidate === 'NEEDS_PAIRING' || candidate === 'AUTH_EXPIRED') return 'NEEDS_PAIRING';
  return 'DISCONNECTED';
}

export function isAuthenticatedOrReady(state: {
  readonly status?: string | null;
  readonly deviceLinked?: boolean;
}): boolean {
  const normalized = String(state.status ?? '')
    .trim()
    .toUpperCase();
  return Boolean(state.deviceLinked) || CONNECTED_STATUSES.has(normalized);
}

/**
 * Authenticated Precedence Rule:
 * If deviceLinked === true or status is CONNECTED/READY, immediately clear
 * any 429 banner and NEEDS_PAIRING state. Never let a 429 overwrite a connected session.
 */
export function reconcilePostPairingState(
  current: PostPairingLifecycleState,
  incoming: PostPairingFleetEvent
): PostPairingLifecycleState {
  const nextStatus = normalizeLifecycleStatus(incoming.status, incoming.stage);
  const nextLinked = Boolean(incoming.deviceLinked) || CONNECTED_STATUSES.has(nextStatus);

  if (nextLinked) {
    return {
      status: nextStatus === 'CONNECTED' ? 'CONNECTED' : 'READY',
      deviceLinked: true,
      threeWayVerified: Boolean(incoming.threeWayVerified ?? current.threeWayVerified),
      rateLimited429: false,
      retryAfterSeconds: null,
      errorMessage: null,
      updatedAt: incoming.updatedAt ?? new Date().toISOString(),
    };
  }

  return {
    status: nextStatus,
    deviceLinked:
      current.deviceLinked && nextStatus !== 'DISCONNECTED' && nextStatus !== 'NEEDS_PAIRING',
    threeWayVerified: Boolean(incoming.threeWayVerified ?? false),
    rateLimited429: current.rateLimited429,
    retryAfterSeconds: current.retryAfterSeconds,
    errorMessage: current.errorMessage,
    updatedAt: incoming.updatedAt ?? current.updatedAt,
  };
}

export function applyRateLimit429Guard(
  current: PostPairingLifecycleState,
  retryAfterSeconds: number | null,
  message: string
): PostPairingLifecycleState {
  if (isAuthenticatedOrReady(current)) {
    return {
      ...current,
      rateLimited429: false,
      retryAfterSeconds: null,
      errorMessage: null,
    };
  }

  return {
    ...current,
    rateLimited429: true,
    retryAfterSeconds: retryAfterSeconds ?? 60,
    errorMessage: message,
  };
}
