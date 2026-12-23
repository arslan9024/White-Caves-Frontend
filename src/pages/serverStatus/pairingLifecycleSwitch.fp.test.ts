// src/pages/serverStatus/pairingLifecycleSwitch.fp.test.ts
import { describe, it, expect } from 'vitest';
import { resolvePairingStageLiveStatus } from './pairingLifecycleSwitch.fp';

describe('resolvePairingStageLiveStatus', () => {
  it('maps pre-pairing stages with live status', () => {
    expect(resolvePairingStageLiveStatus('IDLE').lifecycle).toBe('PRE_PAIRING');
    expect(resolvePairingStageLiveStatus('INITIALIZING')).toMatchObject({
      lifecycle: 'PRE_PAIRING',
      progressPct: 20,
      isTerminal: false,
    });
  });

  it('maps during-pairing stages and Socket.IO aliases', () => {
    expect(resolvePairingStageLiveStatus('CODE_READY')).toMatchObject({
      lifecycle: 'DURING_PAIRING',
      progressPct: 60,
      tone: 'info',
    });
    expect(resolvePairingStageLiveStatus('QR_READY')).toMatchObject({
      lifecycle: 'DURING_PAIRING',
      progressPct: 60,
    });
  });

  it('maps post-pairing stages to completion', () => {
    expect(resolvePairingStageLiveStatus('SYNCING')).toMatchObject({
      lifecycle: 'POST_PAIRING',
      progressPct: 90,
      isTerminal: false,
    });
    expect(resolvePairingStageLiveStatus('READY')).toMatchObject({
      lifecycle: 'POST_PAIRING',
      progressPct: 100,
      tone: 'success',
      isTerminal: true,
    });
  });
});
