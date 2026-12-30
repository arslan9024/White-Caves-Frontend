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
 * 1.1 Pure deduplication for Lead collections by normalized email, phone, or name.
 */
export function deduplicateLeads(leads: readonly Lead[]): Lead[] {
  const seenEmails = new Set<string>();
  const seenPhones = new Set<string>();
  const seenNames = new Set<string>();
  const result: Lead[] = [];

  for (const lead of leads) {
    const email = (lead.email || '').trim().toLowerCase();
    const phone = (lead.phone || '').replace(/\D/g, '');
    const name = (lead.name || '').trim().toLowerCase();

    if (email && seenEmails.has(email)) continue;
    if (phone && seenPhones.has(phone)) continue;
    if (name && seenNames.has(name)) continue;

    if (email) seenEmails.add(email);
    if (phone) seenPhones.add(phone);
    if (name) seenNames.add(name);
    result.push(lead);
  }

  return result;
}

/**
 * 1.2 Pure filter for LeadTypeFilter tabs against lead.lead_type / interest_type / notes.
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
