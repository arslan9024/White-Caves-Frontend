import { describe, expect, it } from 'vitest';
import { maskSimIdForDisplay, toCanonicalSimId, toLocalAuthClientId } from './whatsappSimId.fp';

describe('whatsappSimId.fp', () => {
  it('normalizes masked and E.164 IDs to canonical simId', () => {
    expect(toCanonicalSimId('***0056', true)).toBe('session-master');
    expect(toCanonicalSimId('+971505760056')).toBe('session-971505760056');
    expect(toCanonicalSimId('sim-02-hunter')).toBe('sim-02-hunter');
  });

  it('produces LocalAuth-safe clientIds without * or +', () => {
    expect(toLocalAuthClientId('session-971505760056')).toBe('971505760056');
    expect(toLocalAuthClientId('***0056', '971505760056')).toBe('master');
    expect(toLocalAuthClientId('+971505760056')).toBe('971505760056');
  });

  it('masks SIM IDs per AEG-043-P', () => {
    expect(maskSimIdForDisplay('session-971505760056')).toBe('***0056');
    expect(maskSimIdForDisplay('session-master')).toBe('***0056');
  });
});
