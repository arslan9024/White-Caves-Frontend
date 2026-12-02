/**
 * PreFlightCampaignCard.fp.ts — Pure FP (AEG-046)
 * Computes pre-flight summary metrics for DH2 Part 1 campaign launch.
 */

export interface PreFlightSummary {
  readonly validJids: number;
  readonly skippedInvalidNumbers: number;
  readonly dncExclusions: number;
  readonly estimatedFinishTime: string;
  readonly sampleMessage: string;
}

export function computePreFlightSummary(params: {
  validJids: number;
  skippedInvalidNumbers: number;
  dncExclusions: number;
  avgIntervalSeconds?: number;
  sampleMessage: string;
  now?: Date;
}): PreFlightSummary {
  const avgSec = Math.max(15, params.avgIntervalSeconds ?? 45);
  const totalSeconds = Math.max(0, params.validJids) * avgSec;
  const finishDate = new Date((params.now ?? new Date()).getTime() + totalSeconds * 1000);
  const estimatedFinishTime = finishDate.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Dubai',
  });

  return {
    validJids: params.validJids,
    skippedInvalidNumbers: params.skippedInvalidNumbers,
    dncExclusions: params.dncExclusions,
    estimatedFinishTime: `${estimatedFinishTime} GST`,
    sampleMessage: params.sampleMessage,
  };
}
