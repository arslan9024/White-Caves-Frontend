import { describe, expect, it } from 'vitest';
import { CANONICAL_PORTS } from '../../../shared/contracts/ports.constants';
import {
  READINESS_DEFAULTS,
  computeReadinessPollDelayMs,
  createInitialReadinessState,
  parseHealthPayload,
  reduceReadinessState,
} from '../serverReadiness.fp';

describe('serverReadiness.fp', () => {
  it('creates initial state with canonical server port and restarting status', () => {
    const state = createInitialReadinessState();
    expect(state.status).toBe('restarting');
    expect(state.port).toBe(CANONICAL_PORTS.server);
    expect(state.socketReady).toBe(false);
    expect(state.consecutiveFailures).toBe(0);
    expect(state.retryAfterMs).toBe(READINESS_DEFAULTS.restartingBaseMs);
  });

  it('parses ready, PASS, OK and socketReady=false payloads properly', () => {
    expect(parseHealthPayload(200, { status: 'ready', socketReady: true, port: 5000 })).toEqual({
      ready: true,
      restarting: false,
      socketReady: true,
      port: 5000,
    });
    expect(parseHealthPayload(200, { status: 'PASS' })).toEqual({
      ready: true,
      restarting: false,
      socketReady: true,
      port: CANONICAL_PORTS.server,
    });
    expect(parseHealthPayload(200, { status: 'OK' })).toEqual({
      ready: true,
      restarting: false,
      socketReady: true,
      port: CANONICAL_PORTS.server,
    });
    expect(parseHealthPayload(200, { status: 'ready', socketReady: false })).toEqual({
      ready: false,
      restarting: true,
      socketReady: false,
      port: CANONICAL_PORTS.server,
      retryAfterMs: 1000,
    });
  });

  it('parses 503 restarting / starting payloads with retryAfterMs', () => {
    expect(parseHealthPayload(503, { status: 'restarting', retryAfterMs: 1500 })).toEqual({
      ready: false,
      restarting: true,
      socketReady: false,
      port: CANONICAL_PORTS.server,
      retryAfterMs: 1500,
    });
    expect(parseHealthPayload(503, { status: 'starting', port: 5000 })).toEqual({
      ready: false,
      restarting: true,
      socketReady: false,
      port: 5000,
      retryAfterMs: 1000,
    });
  });

  it('transitions restarting -> online -> restarting -> offline -> online cleanly', () => {
    const t1 = '2026-12-20T12:00:01.000Z';
    const t2 = '2026-12-20T12:00:02.000Z';
    const t3 = '2026-12-20T12:00:03.000Z';
    const t4 = '2026-12-20T12:00:04.000Z';
    const t5 = '2026-12-20T12:00:10.000Z';

    const init = createInitialReadinessState();
    const online = reduceReadinessState(
      init,
      {
        ok: true,
        httpStatus: 200,
        body: { status: 'ready', socketReady: true, port: 5000 },
        latencyMs: 14,
      },
      t1
    );
    expect(online.status).toBe('online');
    expect(online.socketReady).toBe(true);
    expect(online.latencyMs).toBe(14);
    expect(online.consecutiveFailures).toBe(0);
    expect(online.lastReadyAt).toBe(t1);

    const fail1 = reduceReadinessState(
      online,
      {
        ok: false,
        httpStatus: 503,
        body: { status: 'restarting', retryAfterMs: 1000 },
        latencyMs: 5,
      },
      t2
    );
    expect(fail1.status).toBe('restarting');
    expect(fail1.socketReady).toBe(false);
    expect(fail1.consecutiveFailures).toBe(1);
    expect(fail1.retryAfterMs).toBe(1000);

    const fail2 = reduceReadinessState(
      fail1,
      { ok: false, httpStatus: null, body: null, latencyMs: null },
      t3
    );
    expect(fail2.status).toBe('restarting');
    expect(fail2.consecutiveFailures).toBe(2);

    const fail3 = reduceReadinessState(
      fail2,
      { ok: false, httpStatus: null, body: null, latencyMs: null },
      t4
    );
    expect(fail3.status).toBe('offline');
    expect(fail3.consecutiveFailures).toBe(3);

    const recovered = reduceReadinessState(
      fail3,
      { ok: true, httpStatus: 200, body: { status: 'ready', socketReady: true }, latencyMs: 22 },
      t5
    );
    expect(recovered.status).toBe('online');
    expect(recovered.consecutiveFailures).toBe(0);
    expect(recovered.latencyMs).toBe(22);
    expect(recovered.lastReadyAt).toBe(t5);
  });

  it('computes bounded exponential backoff (1s -> 2s -> 4s -> 8s -> 15s) with +/-20% jitter', () => {
    const onlineState = {
      ...createInitialReadinessState(),
      status: 'online' as const,
      consecutiveFailures: 0,
    };
    expect(computeReadinessPollDelayMs(onlineState, () => 0)).toBe(
      READINESS_DEFAULTS.healthyPollMs
    );

    const base = createInitialReadinessState();
    const expectedExact = [1000, 2000, 4000, 8000, 15000, 15000];
    expectedExact.forEach((expectedMs, idx) => {
      const s = { ...base, status: 'restarting' as const, consecutiveFailures: idx + 1 };
      expect(computeReadinessPollDelayMs(s, () => 0.5)).toBe(expectedMs);
      expect(computeReadinessPollDelayMs(s, () => 0)).toBe(Math.round(expectedMs * 0.8));
      expect(computeReadinessPollDelayMs(s, () => 1)).toBe(Math.round(expectedMs * 1.2));
    });
  });
});
