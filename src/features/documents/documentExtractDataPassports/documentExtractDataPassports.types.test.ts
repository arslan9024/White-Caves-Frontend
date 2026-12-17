import { describe, expect, it } from 'vitest';
import {
  CHAR_VALUES,
  MRZ_CHAR_PATTERN,
  MRZ_LINE_LENGTH,
  WEIGHTS,
  type ExtractedPassportData,
  type PassportExtractionResult,
} from './documentExtractDataPassports.types';

const buildExtractedData = (): ExtractedPassportData => ({
  documentType: 'P',
  issuingCountry: 'ARE',
  surname: 'DOE',
  givenNames: 'JANE',
  passportNumber: 'P1234567',
  nationality: 'ARE',
  dateOfBirth: '1990-01-01',
  sex: 'F',
  expiryDate: '2030-01-01',
  personalNumber: null,
});

describe('documentExtractDataPassports.types', () => {
  it('defines canonical MRZ constants', () => {
    expect(MRZ_LINE_LENGTH).toBe(44);
    expect(MRZ_CHAR_PATTERN.test('P<AREDOE<<JANE<<<<<0123456789')).toBe(true);
    expect(MRZ_CHAR_PATTERN.test('invalid-char!')).toBe(false);
    expect(WEIGHTS).toEqual([7, 3, 1]);
    expect(CHAR_VALUES['<']).toBe(0);
    expect(CHAR_VALUES['0']).toBe(0);
    expect(CHAR_VALUES['9']).toBe(9);
    expect(CHAR_VALUES['A']).toBe(10);
    expect(CHAR_VALUES['Z']).toBe(35);
  });

  it('narrows a success PassportExtractionResult and exposes extracted data', () => {
    const result: PassportExtractionResult = {
      success: true,
      data: buildExtractedData(),
      issues: [],
    };

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.passportNumber).toBe('P1234567');
      expect(result.data.personalNumber).toBeNull();
    }
  });

  it('narrows a failure PassportExtractionResult and exposes issues', () => {
    const result: PassportExtractionResult = {
      success: false,
      data: null,
      issues: [{ field: 'mrz', message: 'Invalid MRZ checksum' }],
    };

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.data).toBeNull();
      expect(result.issues).toHaveLength(1);
      expect(result.issues[0]?.field).toBe('mrz');
    }
  });
});
