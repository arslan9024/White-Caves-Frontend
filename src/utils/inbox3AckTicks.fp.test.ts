// src/utils/inbox3AckTicks.fp.test.ts
import { describe, expect, it } from 'vitest';
import { mapMessageAckToTick } from './inbox3AckTicks.fp';

describe('mapMessageAckToTick', () => {
  it('maps whatsapp-web.js ack levels 0..3 to UI tick states', () => {
    expect(mapMessageAckToTick(undefined)).toBe('pending');
    expect(mapMessageAckToTick(0)).toBe('pending');
    expect(mapMessageAckToTick(1)).toBe('sent');
    expect(mapMessageAckToTick(2)).toBe('delivered');
    expect(mapMessageAckToTick(3)).toBe('read');
  });
});
