/**
 * lindaCampaignDryRun.fp.ts — Pure helpers for Campaign Dry-Run Preview,
 * Multi-SIM Failover Routing, and AEG-043-P Privacy Masking.
 * AEG-042 (<350 lines) | AEG-043-P | AEG-046 (Pure FP)
 */

export type PacingMode = 'STANDARD' | 'PROBATION_2X_STRICT' | 'UNDER_REVIEW';

export interface DryRunEvaluationResult {
  readonly ok: boolean;
  readonly dryRun: true;
  readonly curfewActive: boolean;
  readonly curfewWindowGst: string;
  readonly pacingMode: PacingMode;
  readonly remainingQuota: number;
  readonly violations: readonly string[];
}

export interface DryRunPoolSim {
  readonly phoneDigits: string;
  readonly maskedPhone: string;
  readonly status: 'READY' | 'PROBATION' | 'UNDER_REVIEW' | 'NEEDS_REPAIR';
  readonly pacingMode: PacingMode;
  readonly dailyLimit: 40 | 20 | 0;
  readonly sentToday: number;
}

export const DEFAULT_CAMPAIGN_POOL: readonly DryRunPoolSim[] = [
  {
    phoneDigits: '971505760056',
    maskedPhone: '+971-50-***-0056',
    status: 'READY',
    pacingMode: 'STANDARD',
    dailyLimit: 40,
    sentToday: 0,
  },
  {
    phoneDigits: '971505110636',
    maskedPhone: '+971-50-***-0636',
    status: 'READY',
    pacingMode: 'PROBATION_2X_STRICT',
    dailyLimit: 20,
    sentToday: 0,
  },
];

export function selectFailoverSim(pool: readonly DryRunPoolSim[]): DryRunPoolSim | null {
  for (const sim of pool) {
    const remaining = Math.max(0, sim.dailyLimit - sim.sentToday);
    if (
      sim.status !== 'UNDER_REVIEW' &&
      sim.status !== 'NEEDS_REPAIR' &&
      sim.pacingMode !== 'UNDER_REVIEW' &&
      remaining > 0
    ) {
      return sim;
    }
  }
  return null;
}

export function isCampaignDispatchLocked(
  pool: readonly DryRunPoolSim[],
  curfewActive: boolean
): boolean {
  if (curfewActive) return true;
  return selectFailoverSim(pool) === null;
}

export function maskAeg043pPayload(text: string): string {
  return text
    .replace(/\b(?:plot|unit|door|villa|apt)\s*(?:#|no\.?|number)?\s*\d{2,}\b/gi, '[REDACTED_UNIT]')
    .replace(/\bdewa\s*(?:no\.?|number|id|account)?\s*[:#-]?\s*\d{4,}\b/gi, '[REDACTED_DEWA]');
}
