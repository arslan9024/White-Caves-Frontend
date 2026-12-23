import { describe, expect, it } from 'vitest';
import { mapFaultToPresentation, type WhatsAppFaultCode } from './faultPresentation.fp';

describe('faultPresentation.fp', () => {
  it('maps every WhatsAppFaultCode to a non-empty presentation model', () => {
    const codes: WhatsAppFaultCode[] = [
      'SESSION_INVALIDATED',
      'BROWSER_CRASH',
      'STALE_HEARTBEAT',
      'LOCK_CONFLICT',
    ];

    for (const code of codes) {
      const model = mapFaultToPresentation(code);
      expect(model.code).toBe(code);
      expect(model.title.length).toBeGreaterThan(0);
      expect(model.summary.length).toBeGreaterThan(0);
      expect(model.ctaLabel.length).toBeGreaterThan(0);
      expect(model.badgeClass.length).toBeGreaterThan(0);
    }
  });

  it('marks only SESSION_INVALIDATED as requiresRelink=true', () => {
    expect(mapFaultToPresentation('SESSION_INVALIDATED').requiresRelink).toBe(true);
    expect(mapFaultToPresentation('BROWSER_CRASH').requiresRelink).toBe(false);
    expect(mapFaultToPresentation('STALE_HEARTBEAT').requiresRelink).toBe(false);
    expect(mapFaultToPresentation('LOCK_CONFLICT').requiresRelink).toBe(false);
  });
});
