import { describe, it, expect } from 'vitest';
import {
  encodeClusterName,
  encodeStatusLabel,
  hydratePublicRentalView,
  PROPERTY_STATUS_DICTIONARY,
  DAMAC_HILLS_2_CLUSTERS,
  type CompactAkoyaPropertyRecord,
} from './akoyaPmsMetadata';

describe('Frontend akoyaPmsMetadata Codec', () => {
  it('encodes cluster names to numeric codes accurately', () => {
    expect(encodeClusterName('Albizia')).toBe(101);
    expect(encodeClusterName('janusia @ akoya oxygen')).toBe(110);
    expect(encodeClusterName('Camelia')).toBe(126);
  });

  it('encodes property status labels to 1-7 digital codes', () => {
    expect(encodeStatusLabel('Available for Rent')).toBe(1);
    expect(encodeStatusLabel('Looks Vacant')).toBe(2);
    expect(encodeStatusLabel('Occupied by owner')).toBe(3);
    expect(encodeStatusLabel('Rented')).toBe(4);
    expect(encodeStatusLabel('Sale as VOT')).toBe(5);
    expect(encodeStatusLabel('Vacant')).toBe(6);
    expect(encodeStatusLabel('Selling as Rented')).toBe(7);
  });

  it('hydrates public rental DTO stripping private fields', () => {
    const raw: CompactAkoyaPropertyRecord = {
      pNumber: '302851',
      projectCode: 101, // Albizia
      statusCode: 1, // Available for Rent
      layoutCode: 'R2-M',
      doorNumber: 'AB-101',
      plotNumber: 'PLOT-44',
      sdNumber: 'SD-99',
      municipalityNo: 'DM-88',
      dewaPremiseNo: '123456789',
      actualAreaSqFt: 1900,
      askingRentAed: 110000,
      chequesCount: 4,
    };

    const publicView = hydratePublicRentalView(raw);
    expect(publicView).not.toBeNull();
    expect(publicView?.clusterName).toBe('Albizia');
    expect(publicView?.statusLabel).toBe('Available for Rent');
    expect(publicView?.bedrooms).toBe(3);
    expect((publicView as any).doorNumber).toBeUndefined();
    expect((publicView as any).plotNumber).toBeUndefined();
    expect((publicView as any).dewaPremiseNo).toBeUndefined();
  });
});
