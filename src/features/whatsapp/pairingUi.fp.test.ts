import { describe, it, expect } from 'vitest';
import { formatPairingCodeDisplay, computeRemainingCooldown, maskFleetPhone } from './pairingUi.fp';

describe('pairingUi.fp', () => {
  it('formats 8-char pairing code and masks phone numbers', () => {
    expect(formatPairingCodeDisplay('abcd1234')).toBe('ABCD-1234');
    expect(maskFleetPhone('+971501239886')).toBe('+97150***9886');
    expect(computeRemainingCooldown('1970-01-01T00:01:00.000Z', 0)).toBe(60);
    expect(computeRemainingCooldown(null, 0)).toBe(0);
  });
});
