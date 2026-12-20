import { describe, expect, it } from 'vitest';
import { formatRoleLabel, getProfileInitials, maskEmailAddress } from './profileDisplay.fp';

describe('profileDisplay.fp', () => {
  it('derives initials from full name, single word, email, or fallback', () => {
    expect(getProfileInitials('Arslan Malik', 'arslan@whitecaves.ae')).toBe('AM');
    expect(getProfileInitials('Zoe', null)).toBe('ZO');
    expect(getProfileInitials('', 'ops@whitecaves.ae')).toBe('OP');
    expect(getProfileInitials(null, null)).toBe('WC');
  });

  it('masks email addresses while preserving domain', () => {
    expect(maskEmailAddress('arslan@whitecaves.ae')).toBe('ar****@whitecaves.ae');
    expect(maskEmailAddress('ab@whitecaves.ae')).toBe('a*@whitecaves.ae');
    expect(maskEmailAddress(null)).toBe('owner@whitecaves.ae');
    expect(maskEmailAddress('invalid')).toBe('owner@whitecaves.ae');
  });

  it('formats role labels cleanly', () => {
    expect(formatRoleLabel('MANAGING_DIRECTOR')).toBe('MANAGING DIRECTOR');
    expect(formatRoleLabel('squad-captain')).toBe('Squad Captain');
    expect(formatRoleLabel(null)).toBe('Executive');
  });
});
