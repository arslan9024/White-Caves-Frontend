export type CaptainLeadAvailability =
  | 'VACANT'
  | 'AVAILABLE_FOR_RENT'
  | 'AVAILABLE_FOR_SALE'
  | 'AVAILABLE_IN_FUTURE'
  | 'BOTH'
  | 'NOT_AVAILABLE';

export interface CaptainTaskItem {
  id: string;
  name: string;
  status: string;
  community: string | null;
  dealType: string;
  updatedAt: string;
}

export interface CaptainDashboardResponse {
  captain: {
    id: string;
    name: string;
    email: string;
    whatsappContact: string;
    role: string;
    bio: string;
    activeClusters: string[];
    dualRoleTitles: string[];
    escalationSupervisors: {
      leasing: { name: string; code: string; amgrCode: string };
      sales: { name: string; code: string; amgrCode: string };
    };
  };
  progress: {
    isSquadCaptainEligible: boolean;
    squadCount: number;
    minSquadSize: number;
    maxSquadSize: number;
    squadProgressPct: number;
    monthlyCommissionAed: number;
    monthlyTargetAed: number;
    annualTargetAed: number;
    commissionProgressPct: number;
    currentSplit: number;
    targetSplit: number;
  };
  kpis: {
    monthlyWarmLeads: number;
    annualWarmLeads: number;
    monthlyUnlocks?: number;
    annualUnlocks?: number;
  };
  tasks: CaptainTaskItem[];
}

export interface FiveKeyUnlockRequest {
  dewaPremiseNo: string;
  unitNumber: string;
  clusterName: string;
  clusterNumber: string;
  municipalityOrRegNo: string;
}

export interface FiveKeyUnlockResponse {
  verified: boolean;
  error?: string;
  message?: string;
  payload: {
    propertyId: string;
    unitNumber: string | null;
    clusterName: string | null;
    clusterNumber: string | null;
    occupancyStatus: string | null;
    ownerMobile: string | null;
    xpAwarded: number;
  } | null;
}
