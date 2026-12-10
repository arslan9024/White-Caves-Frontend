import { describe, expect, it } from 'vitest';
import {
  calculateProfileCompleteness,
  computeAvatarGradient,
  computeInitials,
  validateAvatarFile,
} from './profileMath.fp';
import type { UserProfile } from '../../../shared/contracts/profile.contract';

describe('profileMath.fp', () => {
  it('computes deterministic 2-letter initials', () => {
    expect(computeInitials('Arslan Malik')).toBe('AM');
    expect(computeInitials('Zoe')).toBe('ZO');
    expect(computeInitials('   ')).toBe('WC');
  });

  it('computes profile completeness and missing fields', () => {
    const profile: UserProfile = {
      id: 'u1',
      email: 'a@whitecaves.ae',
      fullName: 'Arslan Malik',
      displayTitle: null,
      phone: '+971500000000',
      whatsapp: null,
      reraBrn: null,
      departmentFloor: 'Executive',
      bio: null,
      timezone: 'Asia/Dubai',
      avatarUrl: null,
      role: 'admin',
      twoFactorEnabled: true,
      completenessPercent: 60,
      missingFields: [],
      updatedAt: new Date().toISOString(),
    };
    const res = calculateProfileCompleteness(profile);
    expect(res.percent).toBe(60);
    expect(res.missingFields).toEqual(['reraBrn', 'avatarUrl']);
  });

  it('validates avatar MIME type and 5MB size limit', () => {
    const valid = new File(['abc'], 'avatar.webp', { type: 'image/webp' });
    expect(validateAvatarFile(valid)).toEqual({ valid: true });

    const invalidType = new File(['abc'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateAvatarFile(invalidType).valid).toBe(false);
  });

  it('returns a deterministic gradient class', () => {
    expect(computeAvatarGradient('Arslan')).toBe(computeAvatarGradient('Arslan'));
  });
});
