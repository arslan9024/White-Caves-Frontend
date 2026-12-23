// src/pages/serverStatus/useWhatsAppPairing.fp.test.ts
import { describe, it, expect } from 'vitest';
import {
  isStaleConnectedStatus,
  resolveStageEvent,
  shouldSkipInitPairing,
  resolvePairApiResponse,
} from './useWhatsAppPairing.fp';

describe('useWhatsAppPairing.fp', () => {
  describe('isStaleConnectedStatus', () => {
    it('returns true when account is DISCONNECTED or OFFLINE and stage is CONNECTED or READY', () => {
      expect(isStaleConnectedStatus('DISCONNECTED', 'CONNECTED')).toBe(true);
      expect(isStaleConnectedStatus('disconnected', 'ready')).toBe(true);
      expect(isStaleConnectedStatus('OFFLINE', 'CONNECTED')).toBe(true);
      expect(isStaleConnectedStatus('offline', 'READY')).toBe(true);
    });

    it('returns false when account is ONLINE or PAIRING, or stage is not CONNECTED/READY', () => {
      expect(isStaleConnectedStatus('ONLINE', 'CONNECTED')).toBe(false);
      expect(isStaleConnectedStatus('PAIRING', 'READY')).toBe(false);
      expect(isStaleConnectedStatus('DISCONNECTED', 'CODE_READY')).toBe(false);
      expect(isStaleConnectedStatus('DISCONNECTED', 'ERROR')).toBe(false);
      expect(isStaleConnectedStatus(undefined, 'CONNECTED')).toBe(false);
      expect(isStaleConnectedStatus('DISCONNECTED', undefined)).toBe(false);
    });
  });

  describe('resolveStageEvent', () => {
    it('prioritizes positive retryAfterSeconds as RATE_LIMITED', () => {
      expect(
        resolveStageEvent({
          stage: 'ERROR',
          retryAfterSeconds: 45,
          error: 'Too many attempts',
        })
      ).toEqual({
        kind: 'RATE_LIMITED',
        message: 'Too many attempts',
        retryAfterSeconds: 45,
      });

      expect(
        resolveStageEvent({
          stage: 'CODE_READY',
          retryAfterSeconds: 30,
        })
      ).toEqual({
        kind: 'RATE_LIMITED',
        message: 'Rate limited. Retry after 30s',
        retryAfterSeconds: 30,
      });
    });

    it('maps CONNECTED and READY to PAIRED', () => {
      expect(resolveStageEvent({ stage: 'CONNECTED' })).toEqual({ kind: 'PAIRED' });
      expect(resolveStageEvent({ stage: 'READY' })).toEqual({ kind: 'PAIRED' });
    });

    it('maps AUTHENTICATED_SYNCING to SYNCING with fallback message', () => {
      expect(resolveStageEvent({ stage: 'AUTHENTICATED_SYNCING' })).toEqual({
        kind: 'SYNCING',
        message: 'Linking device & syncing session...',
      });
      expect(resolveStageEvent({ stage: 'AUTHENTICATED_SYNCING', message: 'Custom sync' })).toEqual(
        {
          kind: 'SYNCING',
          message: 'Custom sync',
        }
      );
    });

    it('maps CODE_READY only when pairingCode is present', () => {
      expect(resolveStageEvent({ stage: 'CODE_READY', pairingCode: '12345678' })).toEqual({
        kind: 'CODE_RECEIVED',
        code: '1234-5678',
      });
      expect(resolveStageEvent({ stage: 'CODE_READY' })).toEqual({ kind: 'NONE' });
    });

    it('maps QR_READY and QR_FALLBACK only when qrDataUrl is present', () => {
      expect(
        resolveStageEvent({ stage: 'QR_READY', qrDataUrl: 'data:image/png;base64,abc' })
      ).toEqual({
        kind: 'QR_RECEIVED',
        qr: 'data:image/png;base64,abc',
      });
      expect(
        resolveStageEvent({ stage: 'QR_FALLBACK', qrDataUrl: 'data:image/png;base64,xyz' })
      ).toEqual({
        kind: 'QR_RECEIVED',
        qr: 'data:image/png;base64,xyz',
      });
      expect(resolveStageEvent({ stage: 'QR_READY' })).toEqual({ kind: 'NONE' });
    });

    it('maps ERROR to FAIL with fallback message', () => {
      expect(resolveStageEvent({ stage: 'ERROR', error: 'Boom' })).toEqual({
        kind: 'FAIL',
        message: 'Boom',
      });
      expect(resolveStageEvent({ stage: 'ERROR' })).toEqual({
        kind: 'FAIL',
        message: 'Pairing failed',
      });
    });

    it('returns NONE for unknown or non-terminal stages', () => {
      expect(resolveStageEvent({ stage: 'LOADING_WA_WEB' })).toEqual({ kind: 'NONE' });
      expect(resolveStageEvent({ stage: '' })).toEqual({ kind: 'NONE' });
    });
  });

  describe('shouldSkipInitPairing', () => {
    it('returns true for inProgress, active stages, or rate limits', () => {
      expect(shouldSkipInitPairing({ inProgress: true })).toBe(true);
      expect(shouldSkipInitPairing({ stage: { stage: 'CODE_READY' } })).toBe(true);
      expect(shouldSkipInitPairing({ stage: { stage: 'QR_READY' } })).toBe(true);
      expect(shouldSkipInitPairing({ stage: { stage: 'CONNECTED' } })).toBe(true);
      expect(shouldSkipInitPairing({ result: { status: 'READY' } })).toBe(true);
      expect(shouldSkipInitPairing({ stage: { stage: 'ERROR', retryAfterSeconds: 10 } })).toBe(
        true
      );
    });

    it('returns false for null or idle/error without retryAfterSeconds', () => {
      expect(shouldSkipInitPairing(null)).toBe(false);
      expect(shouldSkipInitPairing({ stage: { stage: 'ERROR' } })).toBe(false);
    });
  });

  describe('resolvePairApiResponse', () => {
    it('handles rate limit, failure, and paired responses', () => {
      expect(resolvePairApiResponse(429, false, { retryAfterSeconds: 25 }, 'code', 'pair')).toEqual(
        {
          kind: 'RATE_LIMITED',
          message: 'Rate limited by WhatsApp. Please wait before retrying.',
          retryAfterSeconds: 25,
        }
      );
      expect(resolvePairApiResponse(500, false, { error: 'Server error' }, 'qr', 'pair')).toEqual({
        kind: 'FAIL',
        message: 'Server error',
      });
      expect(
        resolvePairApiResponse(200, true, { data: { status: 'CONNECTED' } }, 'code', 'pair')
      ).toEqual({
        kind: 'PAIRED',
      });
    });
  });
});
