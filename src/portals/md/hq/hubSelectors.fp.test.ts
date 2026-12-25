import { describe, expect, it } from 'vitest';
import {
  buildMaskedRegistryRows,
  formatAedCompact,
  maskSensitiveIdentifier,
} from './hubSelectors.fp';

describe('hubSelectors.fp', () => {
  it('masks sensitive identifiers unless reveal is true', () => {
    expect(maskSensitiveIdentifier('2094817263', false)).toBe('20******63');
    expect(maskSensitiveIdentifier('2094817263', true)).toBe('2094817263');
    expect(maskSensitiveIdentifier('', false)).toBe('****');
  });

  it('formats AED compactly and builds masked registry rows', () => {
    expect(formatAedCompact(1_500_000)).toBe('AED 1.50M');
    expect(formatAedCompact(25_000)).toBe('AED 25.0K');
    const rows = buildMaskedRegistryRows('properties', false);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].maskedDetail).toContain('****');
  });
});
