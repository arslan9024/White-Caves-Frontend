/**
 * fleetSocketFixtures.fp.ts — Pure FP Socket.IO payload builders for WhatsApp fleet E2E specs.
 * AEG-042 (<350 lines), AEG-046 (pure FP), AEG-043-P (masked phone numbers only).
 */

export interface FleetRecoveryErrorFixture {
  readonly sessionId: string;
  readonly maskedPhone: string;
  readonly error: string;
  readonly status: 'NEEDS_PAIRING' | 'ERROR';
  readonly timestamp: string;
}

export interface FleetHealthFixture {
  readonly master: {
    readonly sessionId: string;
    readonly maskedPhone: string;
    readonly status: 'READY' | 'RECOVERING' | 'NEEDS_PAIRING';
  };
  readonly timestamp: string;
}

export interface FleetUpdateFixture {
  readonly simId: string;
  readonly sessionId: string;
  readonly maskedPhone: string;
  readonly status: 'RECOVERING' | 'NEEDS_PAIRING' | 'READY';
}

export interface PairingCodeFixture {
  readonly simId: string;
  readonly sessionId: string;
  readonly maskedPhone: string;
  readonly code: string;
  readonly expiresInSeconds: number;
}

export function buildFleetRecoveryErrorPayload(
  maskedPhone = '***0056',
  error = 'Master session requires 8-digit pairing'
): FleetRecoveryErrorFixture {
  return {
    sessionId: 'session-master',
    maskedPhone,
    error,
    status: 'NEEDS_PAIRING',
    timestamp: new Date().toISOString(),
  };
}

export function buildFleetHealthReadyPayload(maskedPhone = '***0056'): FleetHealthFixture {
  return {
    master: {
      sessionId: 'session-master',
      maskedPhone,
      status: 'READY',
    },
    timestamp: new Date().toISOString(),
  };
}

export function buildSecondaryFleetUpdatePayload(
  simId: string,
  maskedPhone: string,
  status: 'RECOVERING' | 'NEEDS_PAIRING' | 'READY'
): FleetUpdateFixture {
  return {
    simId,
    sessionId: `session-${simId}`,
    maskedPhone,
    status,
  };
}

export function buildPairingCodePayload(
  simId: string,
  maskedPhone: string,
  code = 'ABCD1234'
): PairingCodeFixture {
  return {
    simId,
    sessionId: `session-${simId}`,
    maskedPhone,
    code,
    expiresInSeconds: 180,
  };
}
