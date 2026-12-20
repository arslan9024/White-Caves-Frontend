/**
 * @file featureBridge.types.ts
 * @description AEG-112 One-Way Zoe -> AEGIS Feature Bridge UI contracts.
 */

export type FeatureTicketStatus = 'QUEUED' | 'IN_PROGRESS' | 'SHIPPED';

export interface ZoeFeatureTicket {
  readonly id: string;
  readonly submittedByZoeId: string;
  readonly departmentCode: string;
  readonly bottleneckSummary: string;
  readonly revenueImpactAed: number;
  readonly targetAegisDirectorId: string;
  readonly status: FeatureTicketStatus;
  readonly createdAt: string;
}

export interface SubmitFeatureTicketPayload {
  readonly submittedByZoeId: string;
  readonly departmentCode: string;
  readonly bottleneckSummary: string;
  readonly revenueImpactAed: number;
}

export interface FeatureBridgeListResponse {
  readonly success?: boolean;
  readonly data?: {
    readonly tickets?: readonly ZoeFeatureTicket[];
    readonly count?: number;
  };
}

export interface FeatureBridgeCreateResponse {
  readonly success?: boolean;
  readonly data?: {
    readonly ticket?: ZoeFeatureTicket;
  };
  readonly error?: string;
}
