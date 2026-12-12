import { describe, it, expect } from 'vitest';
import { getPairedStatusHint } from './pairedStatusHint.fp';

describe('pairedStatusHint.fp', () => {
  it('marks PAIRED as reconnectable without re-scanning', () => {
    const hint = getPairedStatusHint('PAIRED');
    expect(hint.actionLabel).toBe('Reconnect');
    expect(hint.canReconnectWithoutScan).toBe(true);
  });

  it('marks ONLINE as having no action', () => {
    const hint = getPairedStatusHint('ONLINE');
    expect(hint.actionLabel).toBeNull();
    expect(hint.canReconnectWithoutScan).toBe(false);
  });

  it('marks PAIRING as finalizing handshake', () => {
    const hint = getPairedStatusHint('PAIRING');
    expect(hint.label).toContain('handshake');
    expect(hint.actionLabel).toBeNull();
  });

  it('marks OFFLINE as requiring Pair', () => {
    const hint = getPairedStatusHint('OFFLINE');
    expect(hint.actionLabel).toBe('Pair');
  });
});
