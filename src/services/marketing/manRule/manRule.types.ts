/**
 * MAN Rule (Money, Authority, Need) — Types & Contracts
 * Domain: Department of Marketing (Lead Qualification & MQL -> SQL Gate)
 */

export type ManPillarKey = 'MONEY' | 'AUTHORITY' | 'NEED';

export type ManFundingType = 'CASH' | 'MORTGAGE_PREAPPROVED' | 'MORTGAGE_UNAPPROVED' | 'UNKNOWN';

export type ManAuthorityLevel =
  | 'SOLE_DECISION_MAKER'
  | 'JOINT_DECISION_MAKER'
  | 'INFLUENCER_OR_ADVISOR'
  | 'INTERMEDIARY_OR_RESEARCHER'
  | 'UNKNOWN';

export type ManNeedUrgency = 'IMMEDIATE_0_3M' | 'SHORT_TERM_3_6M' | 'LONG_TERM_6M_PLUS' | 'UNKNOWN';

export type ManUseCase =
  | 'END_USER_LIVING'
  | 'INVESTMENT_YIELD'
  | 'CAPITAL_APPRECIATION'
  | 'GOLDEN_VISA'
  | 'CORPORATE_RELOCATION'
  | 'UNSPECIFIED';

export type ManRoutingGate =
  'SQL_PRIORITY_DISPATCH' | 'MQL_NURTURE_QUALIFY' | 'AUTOMATED_RETARGET_POOL';

export interface ManQualificationInput {
  leadId: string;
  budgetAed: number;
  fundingType: ManFundingType;
  hasProofOfFunds: boolean;
  authorityLevel: ManAuthorityLevel;
  needUrgency: ManNeedUrgency;
  useCase: ManUseCase;
}

export interface ManPillarEvaluation {
  pillar: ManPillarKey;
  qualified: boolean;
  score: number;
  maxScore: number;
  reason: string;
}

export interface ManEvaluationData {
  leadId: string;
  pillarsConfirmed: number;
  totalScore: number;
  routingGate: ManRoutingGate;
  targetSlaMinutes: number;
  recommendedAction: string;
  breakdown: {
    money: ManPillarEvaluation;
    authority: ManPillarEvaluation;
    need: ManPillarEvaluation;
  };
}

export interface ManRuleResult<T = ManEvaluationData> {
  ok: boolean;
  status: 'EVALUATED' | 'INVALID_INPUT';
  data?: T;
  error?: string;
}
