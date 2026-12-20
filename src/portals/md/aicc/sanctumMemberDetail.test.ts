import { describe, expect, it } from 'vitest';
import { resolveSanctumMemberProfile } from './sanctumMemberDetail.fp';

describe('sanctumMemberDetail.fp', () => {
  it('resolves AI Zoe (COO) with ontology triad and reporting chain', () => {
    const profile = resolveSanctumMemberProfile('zoe-coo-001');
    expect(profile).not.toBeNull();
    expect(profile?.employee.tier).toBe('COO');
    expect(profile?.ontology.actor).toContain('Zoe');
    expect(profile?.reportingChain[0]).toBe('Arslan Malik (MD)');
    expect(profile?.tasks.length).toBeGreaterThan(0);
  });

  it('resolves a Director by id case-insensitively', () => {
    const profile = resolveSanctumMemberProfile('ZOE-DIR-05');
    expect(profile).not.toBeNull();
    expect(profile?.employee.departmentCode).toBe('DEPT-05');
    expect(profile?.ontology.object).toContain('DEPT-05');
  });

  it('returns null for unknown or empty member ids', () => {
    expect(resolveSanctumMemberProfile(null)).toBeNull();
    expect(resolveSanctumMemberProfile('')).toBeNull();
    expect(resolveSanctumMemberProfile('non-existent-id')).toBeNull();
  });
});
