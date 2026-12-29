/**
 * fleetSocketFixtures.fp.ts — Pure FP Socket.IO payload builders for WhatsApp fleet E2E specs.
 * AEG-042 (<350 lines), AEG-046 (pure FP), AEG-043-P (masked phone numbers only).
 */
import { COMPANY_CONFIG } from '../../shared/contracts/company.config';

const MASTER_PHONE_DIGITS = COMPANY_CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');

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
  readonly phoneDigits: string;
  readonly sessionId: string;
  readonly maskedPhone: string;
  readonly status: 'RECOVERING' | 'NEEDS_PAIRING' | 'READY';
}

export interface PairingCodeFixture {
  readonly phoneDigits: string;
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
    sessionId: `session-${MASTER_PHONE_DIGITS}`,
    maskedPhone,
    error,
    status: 'NEEDS_PAIRING',
    timestamp: new Date().toISOString(),
  };
}

export function buildFleetHealthReadyPayload(maskedPhone = '***0056'): FleetHealthFixture {
  return {
    master: {
      sessionId: `session-${MASTER_PHONE_DIGITS}`,
      maskedPhone,
      status: 'READY',
    },
    timestamp: new Date().toISOString(),
  };
}

export function buildSecondaryFleetUpdatePayload(
  phoneDigits: string,
  maskedPhone: string,
  status: 'RECOVERING' | 'NEEDS_PAIRING' | 'READY'
): FleetUpdateFixture {
  return {
    phoneDigits,
    sessionId: `session-${phoneDigits}`,
    maskedPhone,
    status,
  };
}

export function buildPairingCodePayload(
  phoneDigits: string,
  maskedPhone: string,
  code = 'ABCD1234'
): PairingCodeFixture {
  return {
    phoneDigits,
    sessionId: `session-${phoneDigits}`,
    maskedPhone,
    code,
    expiresInSeconds: 180,
  };
}
