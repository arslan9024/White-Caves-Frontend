import { describe, expect, it } from 'vitest';
import { SANCTUM_CANONICAL_ROSTER, SANCTUM_ROSTER_COUNT } from './sanctumRoster.data';
import { assertSanctumRosterInvariants } from './sanctumRoster.fp';

describe('AICC-Sanctum 121 Female Zoe Roster', () => {
  it('enforces 1 COO + 12 Directors + 108 Managers = 121 female employees with zero engineering roles', () => {
    expect(SANCTUM_ROSTER_COUNT).toBe(121);
    const result = assertSanctumRosterInvariants(SANCTUM_CANONICAL_ROSTER);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(result.cooCount).toBe(1);
    expect(result.directorCount).toBe(12);
    expect(result.managerCount).toBe(108);
  });
});
