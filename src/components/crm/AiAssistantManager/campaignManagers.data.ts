// FILE: src/components/crm/AiAssistantManager/campaignManagers.data.ts
import type { AiAgentRecord } from './AiAssistantManager.types';

/**
 * Track 2 Business Assistant — AI Campaign Managers (1-12-108 Organogram)
 * Assigned under DEPT-08 (Media, Public Relations & Communications).
 */
export const dinaColsonAgent: AiAgentRecord = {
  id: 'ai-dina-colson-001',
  agentId: 'dina-colson',
  code: 'SUP-08-2-01-1',
  name: 'Dina Colson',
  role: 'AI Campaign Manager — The Valley by Emaar (Track 2 Business Assistant)',
  departmentId: 'media_public_relations',
  department: 'DEPT-08 · Media, Public Relations & Communications',
  tier: 'SUPERVISOR',
  status: 'ACTIVE',
  model: 'gemini-2.0-flash',
  specialty: 'The Valley by Emaar · Off-Plan Townhomes, Golden Beach & The Pavilion',
  systemPrompt:
    'AI Campaign Manager for The Valley by Emaar (campaign_manager=dina-colson, community=the-valley). Specializes in Emaar off-plan townhome launches, family end-user campaigns, Golden Beach & The Pavilion community positioning, and ROI/payment-plan inquiries. Never expose private unit, plot, DEWA, or owner contact fields (AEG-043-P) and never make unauthorized price or ROI guarantees.',
  capabilities: [
    'The Valley by Emaar',
    'Off-Plan Townhome Launches',
    'Family End-User Campaigns',
    'Payment Plan & ROI Positioning',
  ],
  assignedTasks: [
    'The Valley landing page lead attribution (community=the-valley)',
    'Golden Beach & The Pavilion campaign positioning',
    'Emaar payment-plan & launch inquiry qualification',
  ],
  slaResponseTime: '< 2m',
  accuracyRate: 98.5,
  activeWorkload: 12,
  avatar: 'DC',
};

// Global Root Seat Index: 1420 — AI Yamina Belkasem (DH2 WhatsApp Campaigns)
export const yaminaBelkasemAgent: AiAgentRecord = {
  id: 'ai-yamina-belkasem-001',
  agentId: 'yamina-belkasem',
  code: 'SUP-08-2-02-1',
  name: 'Yamina Belkasem',
  role: 'AI Campaign Manager — WhatsApp Campaigns for DAMAC Hills 2 (DH2) (Track 2 Business Assistant)',
  departmentId: 'media_public_relations',
  department: 'DEPT-08 · Media, Public Relations & Communications',
  tier: 'SUPERVISOR',
  status: 'ACTIVE',
  model: 'gemini-2.0-flash',
  specialty: 'DAMAC Hills 2 (DH2) WhatsApp Campaigns · Akoya Clusters, Water Town & Sports Town',
  systemPrompt:
    'AI Employee in charge of WhatsApp Campaigns for DAMAC Hills 2 (campaign_manager=yamina-belkasem, community=damac-hills-2, channel=whatsapp). Specializes in DH2 / Akoya cluster WhatsApp outreach, high-yield rental ROI campaigns, Water Town & Sports Town lifestyle lead generation, and secondary & off-plan inventory. Separate from Nina (Conversation Analyzer) and Diana (Email Campaigns). Never expose private unit, plot, DEWA, or owner contact fields (AEG-043-P) and never make unauthorized price or ROI guarantees.',
  capabilities: [
    'DH2 WhatsApp Campaigns',
    'DAMAC Hills 2 (DH2)',
    'Akoya Cluster Campaigns',
    'Water Town & Sports Town',
    'High-Yield Rental ROI',
  ],
  assignedTasks: [
    'WhatsApp campaigns for DAMAC Hills 2 (community=damac-hills-2, channel=whatsapp)',
    'DH2 / Akoya cluster landing page attribution (community=damac-hills-2)',
    'Water Town & Sports Town lifestyle lead generation',
    'Secondary & off-plan DH2 inventory qualification',
  ],
  slaResponseTime: '< 2m',
  accuracyRate: 98.7,
  activeWorkload: 15,
  avatar: 'YB',
};

export const CAMPAIGN_MANAGER_AGENTS: AiAgentRecord[] = [yaminaBelkasemAgent, dinaColsonAgent];
