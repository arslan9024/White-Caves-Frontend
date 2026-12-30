// src/pages/serverStatus/leads/leadTypeFilter.fp.ts
import type { Lead } from '../../crm/hooks/useLeadManagement';

export type LeadTypeFilter = 'ALL' | 'BUYER' | 'TENANT' | 'SELLER' | 'LANDLORD';

export const LEAD_TYPE_TABS: readonly { id: LeadTypeFilter; label: string }[] = [
  { id: 'ALL', label: 'ALL' },
  { id: 'BUYER', label: 'BUYER' },
  { id: 'TENANT', label: 'TENANT' },
  { id: 'SELLER', label: 'SELLER' },
  { id: 'LANDLORD', label: 'LANDLORD' },
];

/**
 * 1.1 Pure filter for LeadTypeFilter tabs against lead.lead_type / interest_type / notes.
 */
export function filterLeadsByType(leads: readonly Lead[], leadType: LeadTypeFilter): Lead[] {
  if (leadType === 'ALL') return [...leads];
  const target = leadType.toLowerCase();
  return leads.filter(lead => {
    const raw = (
      (lead as unknown as { lead_type?: string; client_type?: string; type?: string }).lead_type ||
      (lead as unknown as { client_type?: string }).client_type ||
      (lead as unknown as { type?: string }).type ||
      ''
    ).toLowerCase();
    return raw === target || raw.includes(target);
  });
}
