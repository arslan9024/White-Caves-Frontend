import { describe, expect, it } from 'vitest';
import { computeTokenSpendPct, SANCTUM_FALLBACK_TELEMETRY } from './sanctumSelectors.fp';

describe('sanctumSelectors.fp', () => {
  it('computes token spend percentage clamped to 0..100', () => {
    expect(computeTokenSpendPct(SANCTUM_FALLBACK_TELEMETRY.opsTelemetry)).toBe(30);
    expect(
      computeTokenSpendPct({
        ...SANCTUM_FALLBACK_TELEMETRY.opsTelemetry,
        tokenSpendUsd: 0,
        tokenBudgetUsd: 0,
      })
    ).toBe(0);
    expect(
      computeTokenSpendPct({
        ...SANCTUM_FALLBACK_TELEMETRY.opsTelemetry,
        tokenSpendUsd: 120,
        tokenBudgetUsd: 50,
      })
    ).toBe(100);
  });
});
