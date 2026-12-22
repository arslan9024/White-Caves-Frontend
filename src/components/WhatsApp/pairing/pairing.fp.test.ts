// src/components/WhatsApp/pairing/pairing.fp.test.ts (< 350 lines | AEG-042)
import { describe, it, expect } from 'vitest';
import { isPlaceholderSimPhone, isRecoveredSimStatus } from './pairing.fp';

describe('pairing.fp', () => {
  it('detects recovered SIM statuses deterministically', () => {
    expect(isRecoveredSimStatus('ONLINE')).toBe(true);
    expect(isRecoveredSimStatus('connected')).toBe(true);
    expect(isRecoveredSimStatus('READY')).toBe(true);
    expect(isRecoveredSimStatus('DISCONNECTED')).toBe(false);
    expect(isRecoveredSimStatus(undefined, true)).toBe(true);
  });

  it('detects placeholder phone numbers', () => {
    expect(isPlaceholderSimPhone('12345')).toBe(true);
    expect(isPlaceholderSimPhone('+971500000000')).toBe(true);
    expect(isPlaceholderSimPhone('+971505760056')).toBe(false);
  });
});
