/**
 * hrOffers.types.ts — Floor 3 HR Job Offer Frontend Types (AEG-042)
 */

import type {
  CommissionCalculationMode,
  CommissionSlabTier,
} from '../../../shared/contracts/commissionSlab.fp';

export type JobOfferStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SENT'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'EXPIRED'
  | 'WITHDRAWN';

export type RemunerationModel = 'COMMISSION_ONLY' | 'BASIC_PLUS_COMMISSION';

export type CandidateTrack = 'EXPERIENCED' | 'FRESHER';

export type OfferTransitionAction =
  | 'SUBMIT_FOR_APPROVAL'
  | 'APPROVE'
  | 'SEND'
  | 'ACCEPT'
  | 'DECLINE'
  | 'EXPIRE'
  | 'WITHDRAW'
  | 'RETURN_TO_DRAFT';

export interface WorkSupportPackage {
  readonly secondaryPortals: readonly string[];
  readonly offplanMarketing: readonly string[];
  readonly companySimProvided: boolean;
  readonly workPermitSponsored: boolean;
  readonly brokerCardSponsored: boolean;
}

export interface AnnualLeaveRule {
  readonly daysAfter6Months: number;
  readonly daysAfter1Year: number;
}

export interface WorkingSchedule {
  readonly weekdays: string;
  readonly saturday: string;
  readonly holiday: string;
  readonly flexibleForAgents: boolean;
}

export interface JobOfferFormValues {
  applicantFullName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantVisaType: string;
  applicantVisaExpiry: string;
  positionTitle: string;
  jobRole: string;
  hiringDepartmentCode: string;
  hiringDivisionCode: string;
  workLocation: string;
  remunerationModel: RemunerationModel;
  basicSalaryAed: number | null;
  commissionMode: CommissionCalculationMode;
  commissionSlabs: CommissionSlabTier[];
  workSupport: WorkSupportPackage;
  probationMonths: number;
  candidateTrack?: CandidateTrack;
  requiredDealsInProbation?: number;
  sponsorshipReviewMonths: number;
  annualLeaveRule: AnnualLeaveRule;
  proposedJoiningDate: string;
  workingSchedule: WorkingSchedule;
  postProbationRewards: string[];
  reviewCriteria: string[];
  customNotes: string;
}

export interface HrRoleCatalogItem {
  code: string;
  title: string;
  allowedTracks: CandidateTrack[];
}

export interface EvaluateTrackPayload {
  track: CandidateTrack;
  completedModules?: number;
  totalRequiredModules?: number;
  dealsClosedInProbation?: number;
  requiredDeals?: number;
  probationEndsAtIso?: string;
}

export interface TrackEvaluationResult {
  ok: boolean;
  status: string;
  eligible?: boolean;
  reason?: string;
  data?: Record<string, unknown>;
}

export interface JobOfferRecord extends JobOfferFormValues {
  id: string;
  offerCode: string;
  companyName: string;
  officeLocation: string;
  recruitingDivisionCode: string;
  status: JobOfferStatus;
  generatedTaskCodes: string[];
  createdAt: string;
  updatedAt: string;
}
