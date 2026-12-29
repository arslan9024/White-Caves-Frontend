import { describe, expect, it } from 'vitest';
import {
  applyRateLimit429Guard,
  isAuthenticatedOrReady,
  reconcilePostPairingState,
} from './postPairingLifecycle.fp';
import type { PostPairingLifecycleState } from './postPairingLifecycle.types';

const BASE_STATE: PostPairingLifecycleState = {
  status: 'NEEDS_PAIRING',
  deviceLinked: false,
  threeWayVerified: false,
  rateLimited429: true,
  retryAfterSeconds: 45,
  errorMessage: 'HTTP 429',
  updatedAt: null,
};

describe('postPairingLifecycle.fp', () => {
  it('clears 429 and NEEDS_PAIRING immediately when deviceLinked or READY arrives', () => {
    const next = reconcilePostPairingState(BASE_STATE, {
      phoneDigits: '971505760056',
      status: 'READY',
      stage: 'CONNECTED',
      deviceLinked: true,
      threeWayVerified: true,
    });

    expect(next.status).toBe('READY');
    expect(next.deviceLinked).toBe(true);
    expect(next.rateLimited429).toBe(false);
    expect(next.retryAfterSeconds).toBeNull();
    expect(next.errorMessage).toBeNull();
  });

  it('never allows a 429 error to overwrite an already-connected session', () => {
    const connected: PostPairingLifecycleState = {
      status: 'READY',
      deviceLinked: true,
      threeWayVerified: true,
      rateLimited429: false,
      retryAfterSeconds: null,
      errorMessage: null,
      updatedAt: '2026-12-21T07:00:00.000Z',
    };

    const guarded = applyRateLimit429Guard(connected, 60, 'Too many requests');
    expect(guarded.rateLimited429).toBe(false);
    expect(guarded.errorMessage).toBeNull();
    expect(isAuthenticatedOrReady(guarded)).toBe(true);
  });
});
