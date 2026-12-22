/**
 * MAN Rule (Money, Authority, Need) — Pure Functional Evaluators
 * Paradigm: Pure FP (*.fp.ts) — zero side effects, deterministic typed returns.
 */

import {
  MAN_AUTHORITY_PASS_SCORE,
  MAN_AUTHORITY_SCORES,
  MAN_MONEY_THRESHOLDS,
  MAN_NEED_PASS_SCORE,
  MAN_NEED_URGENCY_SCORES,
  MAN_PILLAR_MAX_SCORE,
  MAN_ROUTING_GATES,
} from './manRule.constants';
import type {
  ManEvaluationData,
  ManPillarEvaluation,
  ManQualificationInput,
  ManRoutingGate,
  ManRuleResult,
} from './manRule.types';

export function evaluateMoneyPillar(input: ManQualificationInput): ManPillarEvaluation {
  const { budgetAed, fundingType, hasProofOfFunds } = input;
  let score = 0;

  if (budgetAed >= MAN_MONEY_THRESHOLDS.ULTRA_LUXURY_BUDGET_AED) {
    score += 25;
  } else if (budgetAed >= MAN_MONEY_THRESHOLDS.HIGH_VALUE_BUDGET_AED) {
    score += 20;
  } else if (budgetAed >= MAN_MONEY_THRESHOLDS.MIN_QUALIFYING_BUDGET_AED) {
    score += 15;
  }

  if (fundingType === 'CASH' || fundingType === 'MORTGAGE_PREAPPROVED') {
    score += 10;
  } else if (fundingType === 'MORTGAGE_UNAPPROVED') {
    score += 4;
  }

  if (hasProofOfFunds) {
    score += 5;
  }

  const boundedScore = Math.min(MAN_PILLAR_MAX_SCORE.MONEY, score);
  const qualified = boundedScore >= MAN_MONEY_THRESHOLDS.PASS_SCORE;

  return {
    pillar: 'MONEY',
    qualified,
    score: boundedScore,
    maxScore: MAN_PILLAR_MAX_SCORE.MONEY,
    reason: qualified
      ? 'Budget and funding readiness meet qualifying threshold'
      : 'Insufficient budget or unverified funding readiness',
  };
}

export function evaluateAuthorityPillar(input: ManQualificationInput): ManPillarEvaluation {
  const score = MAN_AUTHORITY_SCORES[input.authorityLevel];
  const qualified = score >= MAN_AUTHORITY_PASS_SCORE;

  return {
    pillar: 'AUTHORITY',
    qualified,
    score,
    maxScore: MAN_PILLAR_MAX_SCORE.AUTHORITY,
    reason: qualified
      ? 'Lead holds direct or joint decision-making authority'
      : 'Lead is an intermediary/researcher or authority is unconfirmed',
  };
}

export function evaluateNeedPillar(input: ManQualificationInput): ManPillarEvaluation {
  const baseScore = MAN_NEED_URGENCY_SCORES[input.needUrgency];
  const hasClearUseCase = input.useCase !== 'UNSPECIFIED';
  const score = Math.min(MAN_PILLAR_MAX_SCORE.NEED, baseScore + (hasClearUseCase ? 0 : -5));
  const boundedScore = Math.max(0, score);
  const qualified = boundedScore >= MAN_NEED_PASS_SCORE;

  return {
    pillar: 'NEED',
    qualified,
    score: boundedScore,
    maxScore: MAN_PILLAR_MAX_SCORE.NEED,
    reason: qualified
      ? 'Clear purchase/lease timeline and use case confirmed'
      : 'Low urgency or unspecified use case',
  };
}

function resolveRoutingGate(pillarsConfirmed: number): ManRoutingGate {
  if (pillarsConfirmed >= MAN_ROUTING_GATES.SQL_PRIORITY_DISPATCH.minPillars) {
    return 'SQL_PRIORITY_DISPATCH';
  }
  if (pillarsConfirmed >= MAN_ROUTING_GATES.MQL_NURTURE_QUALIFY.minPillars) {
    return 'MQL_NURTURE_QUALIFY';
  }
  return 'AUTOMATED_RETARGET_POOL';
}

export function evaluateManRule(input: ManQualificationInput): ManRuleResult<ManEvaluationData> {
  if (!input.leadId.trim() || input.budgetAed < 0) {
    return {
      ok: false,
      status: 'INVALID_INPUT',
      error: 'Valid leadId and non-negative budgetAed are required',
    };
  }

  const money = evaluateMoneyPillar(input);
  const authority = evaluateAuthorityPillar(input);
  const need = evaluateNeedPillar(input);

  const pillarsConfirmed = [money, authority, need].filter(p => p.qualified).length;
  const totalScore = money.score + authority.score + need.score;
  const routingGate = resolveRoutingGate(pillarsConfirmed);
  const gateConfig = MAN_ROUTING_GATES[routingGate];

  return {
    ok: true,
    status: 'EVALUATED',
    data: {
      leadId: input.leadId,
      pillarsConfirmed,
      totalScore,
      routingGate,
      targetSlaMinutes: gateConfig.slaMinutes,
      recommendedAction: gateConfig.action,
      breakdown: {
        money,
        authority,
        need,
      },
    },
  };
}
