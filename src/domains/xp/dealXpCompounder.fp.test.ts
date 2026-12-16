import { describe, it, expect } from 'vitest';
import { calculateDealXp, computeSlaMultiplier } from './dealXpCompounder.fp';

describe('dealXpCompounder.fp', () => {
  it('calculates 100% compounded deal lifecycle (1000 XP base) across all 6 stages', () => {
    const result = calculateDealXp([
      { stage: 1 },
      { stage: 2 },
      { stage: 3 },
      { stage: 4 },
      { stage: 5 },
      { stage: 6 },
    ]);
    expect(result.baseXpTotal).toBe(1000);
    expect(result.multipliedXpTotal).toBe(1000);
    expect(result.compoundedPercent).toBe(100);
    expect(result.floor7Xp).toBe(250);
    expect(result.floor6Xp).toBe(750);
    expect(result.totalCaptainXp).toBe(1000);
    expect(result.ownerContactTierUnlocked).toBe(true);
  });

  it('applies SLA streak multipliers between 1.1x and 1.25x', () => {
    expect(computeSlaMultiplier(false, 3)).toBe(1.0);
    expect(computeSlaMultiplier(true, 1)).toBe(1.1);
    expect(computeSlaMultiplier(true, 2)).toBe(1.15);
    expect(computeSlaMultiplier(true, 3)).toBe(1.2);
    expect(computeSlaMultiplier(true, 5)).toBe(1.25);

    const result = calculateDealXp([{ stage: 1, onTimeBeforeClawback: true, slaStreakCount: 4 }]);
    expect(result.floor7Xp).toBe(125);
    expect(result.compoundedPercent).toBe(10);
    expect(result.ownerContactTierUnlocked).toBe(true);
  });
});
