export type CoBrokingIntent = 'AGENT_NEEDS_UNIT' | 'AGENT_HAS_UNIT' | 'TENANT_BUYER_MATCH';

export interface CoBrokingLead {
  id: string;
  agentD2Name: string;
  agencyName: string;
  intent: CoBrokingIntent;
  cluster: string;
  bedrooms: number;
  budgetAed: number;
  formIDrafted: boolean;
  formIApproved: boolean;
}

export const CO_BROKING_SUPERVISOR = {
  seatCode: 'SUP-04-2-01-3',
  name: 'Kareem (Co-Broking A2A AI)',
  commissionSplit: '50/50',
} as const;

export function approveFormIForLead(lead: CoBrokingLead): CoBrokingLead {
  return { ...lead, formIDrafted: true, formIApproved: true };
}
