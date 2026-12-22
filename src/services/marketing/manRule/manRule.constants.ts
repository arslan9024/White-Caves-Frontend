/**
 * MAN Rule (Money, Authority, Need) — Constants & Thresholds (SSOT)
 * Zero hardcoded values in logic files (AEG-042 / AEG-058).
 */

import type { ManAuthorityLevel, ManNeedUrgency, ManRoutingGate } from './manRule.types';

export const MAN_PILLAR_MAX_SCORE = {
  MONEY: 40,
  AUTHORITY: 30,
  NEED: 30,
} as const;

export const MAN_MONEY_THRESHOLDS = {
  MIN_QUALIFYING_BUDGET_AED: 1_000_000,
  HIGH_VALUE_BUDGET_AED: 5_000_000,
  ULTRA_LUXURY_BUDGET_AED: 15_000_000,
  PASS_SCORE: 25,
} as const;

export const MAN_AUTHORITY_SCORES: Record<ManAuthorityLevel, number> = {
  SOLE_DECISION_MAKER: 30,
  JOINT_DECISION_MAKER: 24,
  INFLUENCER_OR_ADVISOR: 14,
  INTERMEDIARY_OR_RESEARCHER: 6,
  UNKNOWN: 0,
};

export const MAN_AUTHORITY_PASS_SCORE = 20;

export const MAN_NEED_URGENCY_SCORES: Record<ManNeedUrgency, number> = {
  IMMEDIATE_0_3M: 30,
  SHORT_TERM_3_6M: 20,
  LONG_TERM_6M_PLUS: 10,
  UNKNOWN: 0,
};

export const MAN_NEED_PASS_SCORE = 20;

export const MAN_ROUTING_GATES: Record<
  ManRoutingGate,
  { minPillars: number; slaMinutes: number; action: string }
> = {
  SQL_PRIORITY_DISPATCH: {
    minPillars: 3,
    slaMinutes: 15,
    action: 'Immediate priority routing to Sales Advisor (3/3 MAN confirmed)',
  },
  MQL_NURTURE_QUALIFY: {
    minPillars: 2,
    slaMinutes: 240,
    action: 'Route to Marketing qualification call / WhatsApp bot before Sales handoff',
  },
  AUTOMATED_RETARGET_POOL: {
    minPillars: 0,
    slaMinutes: 1440,
    action: 'Keep in automated newsletter and retargeting pool; do not consume agent capacity',
  },
};
