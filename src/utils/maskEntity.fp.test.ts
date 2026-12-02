import { describe, expect, it } from 'vitest';
import { maskEntities, maskEntity, maskValue } from './maskEntity.fp';

describe('maskEntity.fp (AEG-043-P)', () => {
  it('masks sensitive property and owner fields when unauthorized', () => {
    const raw = {
      id: 'prop-1',
      title: 'Marina Gate',
      doorNumber: '1204',
      plotNumber: 'PLT-9921',
      sdNumber: 'SD-4412',
      municipalityNo: 'MUN-882',
      dewaPremiseNo: 'DEWA-12345',
      ownerPhone: '+971501234567',
      ownerEmail: 'owner@example.com',
    };

    const masked = maskEntity(raw, false);
    expect(masked.title).toBe('Marina Gate');
    expect(masked.doorNumber).toBe('12••••4');
    expect(masked.plotNumber).toBe('PL••••1');
    expect(masked.sdNumber).toBe('SD••••2');
    expect(masked.municipalityNo).toBe('MU••••2');
    expect(masked.dewaPremiseNo).toBe('DE••••5');
    expect(masked.ownerPhone).toBe('+9••••7');
    expect(masked.ownerEmail).toBe('ow••••m');
  });

  it('returns unmasked entity when authorized', () => {
    const raw = { id: 'prop-2', doorNumber: '404' };
    expect(maskEntity(raw, true)).toEqual(raw);
    expect(maskEntities([raw], true)).toEqual([raw]);
  });

  it('handles short or empty values safely', () => {
    expect(maskValue('')).toBe('••••');
    expect(maskValue('12')).toBe('••••');
    expect(maskValue(null)).toBe('••••');
  });
});
