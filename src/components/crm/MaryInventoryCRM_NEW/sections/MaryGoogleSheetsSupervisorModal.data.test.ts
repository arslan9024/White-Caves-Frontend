import { describe, it, expect } from 'vitest';
import {
  OFFLINE_SAMPLE_PREVIEW,
  convertPreviewToInventory,
  runLocalPromotion,
} from './MaryGoogleSheetsSupervisorModal.data';

describe('MaryGoogleSheetsSupervisorModal Akoya Codec & Promotion', () => {
  it('encodes preview rows with Akoya PMS cluster/status/layout codes', () => {
    const items = convertPreviewToInventory(OFFLINE_SAMPLE_PREVIEW) as any[];
    expect(items).toHaveLength(OFFLINE_SAMPLE_PREVIEW.length);
    expect(items[0].pNumber).toBe('P-DH2-VD-142');
    expect(items[0].projectCode).toBe(122); // Vardon
    expect(items[0].statusCode).toBe(1); // Available for Rent
    expect(items[0].layoutCode).toBe('R2-M');
    expect(items[0].promotedFromSheet).toBe(true);
    expect(items[1].projectCode).toBe(116); // Pacifica
    expect(items[1].layoutCode).toBe('R2-EE');
  });

  it('runLocalPromotion flags available rows as hot inventory and strips private phone from publicView', () => {
    const results = runLocalPromotion([
      ...OFFLINE_SAMPLE_PREVIEW.slice(0, 1),
      {
        ...OFFLINE_SAMPLE_PREVIEW[1],
        propertyStatus: 'Rented',
      },
    ]);

    expect(results[0].isHotInventory).toBe(true);
    expect(results[0].clusterName).toBe('Vardon');
    expect(results[0].publicView?.clusterName).toBe('Vardon');
    expect((results[0].publicView as any)?.ownerPhone).toBeUndefined();
    expect((results[0].publicView as any)?.doorNumber).toBeUndefined();

    expect(results[1].isHotInventory).toBe(false);
    expect(results[1].publicView).toBeNull();
  });
});
