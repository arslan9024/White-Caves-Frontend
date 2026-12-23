import type {
  CaptainInventoryItem,
  CaptainLeadItem,
  CaptainLeadStatus,
  CaptainLookupForm,
  CaptainOwnerDetails,
} from './captainPortal.types';

export function hasLookupCriteria(form: CaptainLookupForm): boolean {
  return Boolean(
    form.cluster.trim() ||
    form.unitNumber.trim() ||
    form.dewaPremiseNumber.trim() ||
    form.municipalityNumber.trim() ||
    form.registrationNumber.trim()
  );
}

export function createLeadFromOwner(
  owner: CaptainOwnerDetails,
  assignedTo = 'Mr. Jerry'
): CaptainLeadItem {
  return {
    id: `lead-${owner.propertyId}-${Date.now()}`,
    propertyId: owner.propertyId,
    area: owner.area,
    cluster: owner.cluster,
    unitNumber: owner.unitNumber,
    ownerName: owner.ownerName,
    ownerMobile: owner.ownerMobile,
    ownerEmail: owner.ownerEmail,
    status: 'NEW',
    assignedTo,
    updatedAt: new Date().toISOString(),
  };
}

export function syncInventoryFromLead(
  lead: CaptainLeadItem,
  existing: readonly CaptainInventoryItem[]
): CaptainInventoryItem[] {
  const withoutLead = existing.filter(item => item.leadId !== lead.id);
  if (lead.status !== 'AVAILABLE_FOR_RENT' && lead.status !== 'AVAILABLE_FOR_SALE') {
    return withoutLead;
  }
  const purpose: 'RENT' | 'SALE' = lead.status === 'AVAILABLE_FOR_RENT' ? 'RENT' : 'SALE';
  return [
    {
      id: `inv-${lead.propertyId}`,
      leadId: lead.id,
      area: lead.area,
      cluster: lead.cluster,
      unitNumber: lead.unitNumber,
      ownerName: lead.ownerName,
      ownerMobile: lead.ownerMobile,
      purpose,
      status: lead.status,
      updatedAt: new Date().toISOString(),
    },
    ...withoutLead,
  ];
}

export function filterInventoryByPurpose(
  items: readonly CaptainInventoryItem[],
  purpose: 'RENT' | 'SALE'
): CaptainInventoryItem[] {
  return items.filter(item => item.purpose === purpose);
}

export function getLeadStatusBadgeClass(status: CaptainLeadStatus): string {
  switch (status) {
    case 'AVAILABLE_FOR_RENT':
      return 'bg-emerald-100 text-emerald-800';
    case 'AVAILABLE_FOR_SALE':
      return 'bg-blue-100 text-blue-800';
    case 'NOT_INTERESTED':
      return 'bg-slate-200 text-slate-700';
    default:
      return 'bg-amber-100 text-amber-800';
  }
}
