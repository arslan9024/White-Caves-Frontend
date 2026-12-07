// FILE: src/components/dashboard/AgentDashboard/AgentWorkspace.types.ts
/**
 * Agent Workspace Types
 * Standard: AEG-047 (Atomic Typecheck-First Gate) & AEG-042 (<350 lines)
 */

import type { Property } from '../../../services/propertiesAPI';

export type AgentDashboardTab = 'leads' | 'deals' | 'viewings' | 'inventory';

export type LeadType = 'Buyer' | 'Seller' | 'Tenant' | 'Landlord';
export type LeadStage = 'Cold' | 'Warm' | 'Hot' | 'Closed';

export interface AgentLead {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  leadType: LeadType;
  stage: LeadStage;
  budgetAed?: number;
  community?: string;
  assignedAgentId: string;
  updatedAt?: string;
}

export type DealPipelineType = 'leasing' | 'sales';

export interface AgentDeal {
  id: string;
  pipeline: DealPipelineType;
  title: string;
  propertyTitle?: string;
  clientName?: string;
  amountAed: number;
  status: string;
  brokerAgentId: string;
  updatedAt?: string;
}

export type ViewingStatus = 'scheduled' | 'completed' | 'cancelled' | 'no_show';

export interface AgentViewing {
  id: string;
  propertyId: string;
  propertyTitle: string;
  community?: string;
  clientName: string;
  scheduledAt: string;
  status: ViewingStatus;
  assignedAgentId: string;
}

export interface MaskedDh2Property {
  id: string;
  title: string;
  community: string;
  type: Property['type'];
  listingType: Property['listingType'];
  status: Property['status'];
  price: number;
  bedrooms?: number;
  sqft?: number;
  isAssignedToMe: boolean;
  ownerDisplay: string;
  ownerPhoneDisplay: string;
  permitDisplay: string;
}
