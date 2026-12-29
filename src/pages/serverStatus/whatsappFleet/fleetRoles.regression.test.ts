import { describe, expect, it } from 'vitest';
import {
  isSovereignMasterPhone,
  isUnderReviewSim,
  resolveSimSlotIndex,
  sortFleetSimRoles,
} from './fleetRoles.fp';
import type { FleetSimRoleDTO } from './fleetRoles.types';
import { toCanonicalPhoneDigits } from '../../../../shared/domain/whatsappPhoneDigits.fp';

describe('Gate 2 Regression — Frontend fleetRoles.fp', () => {
  it('BUG-7a: detects reserved ***6136 UNDER_REVIEW suffix via phoneDigits and maskedMsisdn', () => {
    expect(
      isUnderReviewSim({
        approvalStatus: 'PENDING',
        maskedMsisdn: '***6136',
        phoneDigits: '971563616136',
      })
    ).toBe(true);
  });

  it('distinguishes secondary sharing last 4 digits from Master, sorts Master first, and resolves findIndex(-1) for missing target', () => {
    const legacySlot = `${['s', 'im'].join('')}-0`;
    expect(isSovereignMasterPhone('971501110056')).toBe(false);
    expect(isSovereignMasterPhone('971505760056')).toBe(true);
    expect(toCanonicalPhoneDigits('')).toBe('');
    expect(toCanonicalPhoneDigits(legacySlot)).toBe('');
    expect(toCanonicalPhoneDigits(`session-${legacySlot}`)).toBe('');
    expect(toCanonicalPhoneDigits('***9999')).toBe('');
    expect(toCanonicalPhoneDigits('+971501110056')).toBe('971501110056');

    const sorted = sortFleetSimRoles([
      { phoneDigits: '971502220056', roleTier: 'HUNTER' } as FleetSimRoleDTO,
      { phoneDigits: '971505760056', roleTier: 'SOVEREIGN_MASTER' } as FleetSimRoleDTO,
      { phoneDigits: '971501110056', roleTier: 'SERVANT' } as FleetSimRoleDTO,
    ]);
    expect(sorted.map(s => s.phoneDigits)).toEqual([
      '971505760056',
      '971501110056',
      '971502220056',
    ]);
    expect(resolveSimSlotIndex(sorted, '971505760056')).toBe(0);
    expect(resolveSimSlotIndex(sorted, '971501110056')).toBe(1);
    expect(resolveSimSlotIndex(sorted, '971509999999')).toBe(-1);
  });
});
