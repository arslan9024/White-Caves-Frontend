import { describe, expect, it } from 'vitest';
import { searchTeamMembers } from './teamMemberSearch.fp';

describe('teamMemberSearch.fp', () => {
  it('returns default limited list when query is empty', () => {
    const results = searchTeamMembers('');
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(8);
  });

  it('finds Zoe AICC-Sanctum members with /dashboard/aicc-sanctum route', () => {
    const results = searchTeamMembers('Zoe');
    expect(
      results.some(
        m => m.team === 'ZOE_SANCTUM' && m.route.startsWith('/dashboard/aicc-sanctum?member=')
      )
    ).toBe(true);
  });

  it('finds AEGIS Engineering directors with /dashboard/aegis-command route', () => {
    const results = searchTeamMembers('Turing');
    expect(
      results.some(
        m =>
          m.team === 'AEGIS_ENGINEERING' &&
          m.route === '/dashboard/aegis-command?member=aegis-dir-01'
      )
    ).toBe(true);
  });
});
