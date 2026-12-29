// src/features/whatsapp/pairingStageMachine.fp.test.ts (< 150 lines | AEG-042)
import { describe, expect, it } from 'vitest';
import {
  canTransitionStage,
  classifyPairingError,
  getPairingStageMeta,
  transitionPairingStage,
} from './pairingStageMachine.fp';

describe('pairingStageMachine.fp', () => {
  it('allows valid forward transitions', () => {
    expect(canTransitionStage('IDLE', 'INITIALIZING')).toBe(true);
    expect(canTransitionStage('INITIALIZING', 'PAIRING')).toBe(true);
    expect(canTransitionStage('PAIRING', 'CODE_READY')).toBe(true);
    expect(canTransitionStage('CODE_READY', 'READY')).toBe(true);
  });

  it('blocks out-of-order regressions after terminal TIMEOUT/FAILED/READY', () => {
    expect(transitionPairingStage('TIMEOUT', 'CODE_READY').ok).toBe(false);
    expect(transitionPairingStage('FAILED', 'SYNCING').ok).toBe(false);
    expect(transitionPairingStage('READY', 'CODE_READY').ok).toBe(false);
    expect(transitionPairingStage('TIMEOUT', 'INITIALIZING')).toEqual({
      ok: true,
      stage: 'INITIALIZING',
    });
  });

  it('classifies DOM_LOAD_TIMEOUT, RATE_LIMIT_429, and INVALID_E164', () => {
    const timeoutErr = classifyPairingError(
      new Error('WhatsApp Web DOM load timed out after 25s for 971501234567')
    );
    expect(timeoutErr.code).toBe('DOM_LOAD_TIMEOUT');
    expect(timeoutErr.targetStage).toBe('TIMEOUT');
    expect(timeoutErr.recommendForceFresh).toBe(true);

    const rateErr = classifyPairingError(new Error('HTTP 429 rate limit: retry in 45s'));
    expect(rateErr.code).toBe('RATE_LIMIT_429');
    expect(rateErr.targetStage).toBe('COOLDOWN');
    expect(rateErr.retryAfterSeconds).toBe(45);

    const phoneErr = classifyPairingError(
      new Error('Valid E.164 phone number is required for 8-digit pairing code')
    );
    expect(phoneErr.code).toBe('INVALID_E164');
    expect(phoneErr.targetStage).toBe('FAILED');
    expect(phoneErr.recommendForceFresh).toBe(false);
  });

  it('projects UI metadata via getPairingStageMeta', () => {
    const meta = getPairingStageMeta('TIMEOUT');
    expect(meta.isTerminal).toBe(true);
    expect(meta.canRetry).toBe(true);
    expect(meta.recommendForceFresh).toBe(true);

    const cooldown = getPairingStageMeta('COOLDOWN', 30);
    expect(cooldown.canRetry).toBe(false);
    expect(cooldown.retryAfterSeconds).toBe(30);
  });
});
