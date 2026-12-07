// FILE: src/components/dashboard/AgentDashboard/AgentDashboard.fp.ts
/**
 * Pure Functional Helpers for Agent Dashboard
 * Enforces AEG-051 (Need-to-Know) & AEG-043-P (DH2 Inventory Masking)
 */

import type { Property } from '../../../services/propertiesAPI';
import type {
  AgentDeal,
  AgentLead,
  AgentViewing,
  LeadStage,
  LeadType,
  MaskedDh2Property,
} from './AgentDashboard.types';

export const LEAD_TYPES: readonly LeadType[] = ['Buyer', 'Seller', 'Tenant', 'Landlord'];
export const LEAD_STAGES: readonly LeadStage[] = ['Cold', 'Warm', 'Hot', 'Closed'];

export const filterLeadsByAgent = (
  leads: readonly AgentLead[],
  agentId: string
): AgentLead[] => {
  if (!agentId) return [];
  return leads.filter((lead) => lead.assignedAgentId === agentId);
};

export const filterLeadsByTypeAndStage = (
  leads: readonly AgentLead[],
  typeFilter: LeadType | 'All',
  stageFilter: LeadStage | 'All'
): AgentLead[] =>
  leads.filter((lead) => {
    const typeMatch = typeFilter === 'All' || lead.leadType === typeFilter;
    const stageMatch = stageFilter === 'All' || lead.stage === stageFilter;
    return typeMatch && stageMatch;
  });

export const filterDealsByAgent = (
  deals: readonly AgentDeal[],
  agentId: string
): AgentDeal[] => {
  if (!agentId) return [];
  return deals.filter((deal) => deal.brokerAgentId === agentId);
};

export const filterViewingsByAgent = (
  viewings: readonly AgentViewing[],
  agentId: string
): AgentViewing[] => {
  if (!agentId) return [];
  return viewings.filter((viewing) => viewing.assignedAgentId === agentId);
};

/**
 * AEG-043-P: Mask sensitive owner/permit fields for unassigned DH2 listings.
 * Unmasked ONLY when property.assignedAgentId === userAgentId.
 */
export const maskDh2Property = (
  property: Property,
  userAgentId: string
): MaskedDh2Property => {
  const isAssignedToMe = Boolean(
    userAgentId && property.assignedAgentId === userAgentId
  );

  return {
    id: property.id,
    title: property.title,
    community: property.community || property.area || 'Dubai Hills 2',
    type: property.type,
    listingType: property.listingType,
    status: property.status,
    price: property.price,
    bedrooms: property.bedrooms,
    sqft: property.sqft,
    isAssignedToMe,
    ownerDisplay: isAssignedToMe
      ? property.owner?.name || 'Assigned Owner'
      : 'Masked (Unassigned)',
    ownerPhoneDisplay: isAssignedToMe
      ? property.owner?.phone || 'N/A'
      : '•••• ••••',
    permitDisplay: isAssignedToMe
      ? property.trakheesiPermit || property.titleDeedNumber || 'N/A'
      : '[AEG-043-P Masked]',
  };
};

export const formatAed = (amount: number): string =>
  `AED ${amount.toLocaleString('en-US')}`;

export const getNextLeadStage = (current: LeadStage): LeadStage | null => {
  const idx = LEAD_STAGES.indexOf(current);
  if (idx === -1 || idx >= LEAD_STAGES.length - 1) return null;
  return LEAD_STAGES[idx + 1];
};
