import { describe, it, expect } from 'vitest';
import { formatDubaiSlotPreview, maskInventoryOptionLabel } from './viewingUi.fp';

describe('viewingUi.fp', () => {
  it('formats Dubai GST slot preview', () => {
    expect(formatDubaiSlotPreview('2026-12-15T10:00:00.000Z')).toBe('2026-12-15 14:00 GST');
  });

  it('masks unit/plot numbers in inventory option labels', () => {
    const label = maskInventoryOptionLabel('Albizia Unit 456', 3, 125000);
    expect(label).not.toContain('456');
    expect(label).toContain('Albizia');
    expect(label).toContain('3BR');
  });
});
