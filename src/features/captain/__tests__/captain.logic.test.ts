import { describe, it, expect } from 'vitest';
import { buildWhatsAppUrl, formatSplitLabel, parseClusterList } from '../captain.logic';

describe('captain.logic', () => {
  it('formats commission split labels cleanly', () => {
    expect(formatSplitLabel(0.5)).toBe('50/50');
    expect(formatSplitLabel(0.7)).toBe('70/30');
  });

  it('parses comma-separated cluster lists and trims whitespace', () => {
    expect(parseClusterList(' Vardon, Amazonia , , Claret ')).toEqual([
      'Vardon',
      'Amazonia',
      'Claret',
    ]);
  });

  it('builds WhatsApp wa.me links with digits only', () => {
    expect(buildWhatsAppUrl('+971 50-123-4567')).toBe('https://wa.me/971501234567');
  });
});
