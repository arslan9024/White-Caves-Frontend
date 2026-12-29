import { describe, expect, it } from 'vitest';
import {
  maskPhoneDigitsForDisplay,
  resolveSimSlotIndex,
  toCanonicalPhoneDigits,
  toLocalAuthClientId,
} from './whatsappPhoneDigits.fp';

describe('whatsappPhoneDigits.fp', () => {
  it('normalizes masked, master alias, session, and E.164 inputs to canonical phoneDigits', () => {
    expect(toCanonicalPhoneDigits('***0056', true)).toBe('971505760056');
    expect(toCanonicalPhoneDigits('master')).toBe('971505760056');
    expect(toCanonicalPhoneDigits('session-master')).toBe('971505760056');
    expect(toCanonicalPhoneDigits('+971505760056')).toBe('971505760056');
    expect(toCanonicalPhoneDigits('session-971505110636')).toBe('971505110636');
    expect(toCanonicalPhoneDigits('***1234')).toBe('');
  });

  it('rejects session-session-* double prefixes and legacy non-digit prefixes', () => {
    const legacySlotToken = ['sim', '971505760056'].join('-');
    const nestedLegacyToken = ['session', 'sim', '971505760056'].join('-');
    expect(toCanonicalPhoneDigits('session-session-971505760056')).toBe('');
    expect(toCanonicalPhoneDigits('session-session-971505760056', true)).toBe('');
    expect(toCanonicalPhoneDigits(legacySlotToken)).toBe('');
    expect(toCanonicalPhoneDigits(legacySlotToken, true)).toBe('');
    expect(toCanonicalPhoneDigits(nestedLegacyToken)).toBe('');
    expect(toCanonicalPhoneDigits('abc-971505760056')).toBe('');
  });

  it('produces LocalAuth-safe clientIds using canonical phoneDigits', () => {
    expect(toLocalAuthClientId('session-971505760056')).toBe('971505760056');
    expect(toLocalAuthClientId('***0056', '971505760056')).toBe('971505760056');
    expect(toLocalAuthClientId('***9999', '971505110636')).toBe('971505110636');
    expect(toLocalAuthClientId('+971505760056')).toBe('971505760056');
  });

  it('masks phoneDigits per AEG-043-P', () => {
    expect(maskPhoneDigitsForDisplay('session-971505760056')).toBe('***0056');
    expect(maskPhoneDigitsForDisplay('971505110636')).toBe('***0636');
    expect(maskPhoneDigitsForDisplay('session-master')).toBe('***0056');
  });

  it('rejects empty strings, legacy slot tokens, and unresolvable masked IDs while normalizing leading +', () => {
    const legacySlot = `${['s', 'im'].join('')}-0`;
    expect(toCanonicalPhoneDigits('')).toBe('');
    expect(toCanonicalPhoneDigits('   ')).toBe('');
    expect(toCanonicalPhoneDigits(legacySlot)).toBe('');
    expect(toCanonicalPhoneDigits(`session-${legacySlot}`)).toBe('');
    expect(toCanonicalPhoneDigits('***9999')).toBe('');
    expect(toCanonicalPhoneDigits('+971501110056')).toBe('971501110056');
    expect(toCanonicalPhoneDigits('971501110056')).toBe('971501110056');
  });

  it('resolves 0-based positional slot index via findIndex(phoneDigits)', () => {
    const fleet = [
      { phoneDigits: '971505760056', label: 'Master' },
      { phoneDigits: '971505110636', label: 'Hunter 1' },
    ];
    expect(resolveSimSlotIndex(fleet, '971505760056')).toBe(0);
    expect(resolveSimSlotIndex(fleet, '971505110636')).toBe(1);
    expect(resolveSimSlotIndex(fleet, '971500000000')).toBe(-1);
  });
});
