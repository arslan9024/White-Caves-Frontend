import { describe, it, expect } from 'vitest';
import { computePreFlightSummary } from './PreFlightCampaignCard.fp';

describe('PreFlightCampaignCard.fp', () => {
  it('computes pre-flight summary with GST finish time', () => {
    const summary = computePreFlightSummary({
      validJids: 100,
      skippedInvalidNumbers: 7,
      dncExclusions: 3,
      avgIntervalSeconds: 45,
      sampleMessage: 'Hello from White Caves Dubai regarding your DH2 villa.',
      now: new Date('2026-12-02T06:00:00Z'), // 10:00 GST
    });

    expect(summary.validJids).toBe(100);
    expect(summary.skippedInvalidNumbers).toBe(7);
    expect(summary.dncExclusions).toBe(3);
    expect(summary.estimatedFinishTime).toContain('GST');
  });
});
