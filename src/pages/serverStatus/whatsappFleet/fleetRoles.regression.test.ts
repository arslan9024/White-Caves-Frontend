import { describe, expect, it } from 'vitest';
import { isUnderReviewSim } from './fleetRoles.fp';

describe('Gate 2 Regression — Frontend fleetRoles.fp', () => {
  it('BUG-7a: detects reserved ***6136 UNDER_REVIEW suffix even when simId contains digits (sim-11)', () => {
    expect(
      isUnderReviewSim({
        approvalStatus: 'PENDING',
        maskedMsisdn: '***6136',
        simId: 'sim-11',
      })
    ).toBe(true);
  });
});
