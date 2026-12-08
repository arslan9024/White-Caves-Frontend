import type { AiAgentRecord } from './AiAssistantManager.types';

export const jenWangAgent: AiAgentRecord = {
  id: 'ai-jen-wang-001',
  agentId: 'jen_wang',
  code: 'SUP-08-1-01-2',
  name: 'AI Jen Wang',
  role: 'Supervisor — Google Contacts & Label Sync (Reports to AMGR-08-1-01 AI Nina → MGR-08-1 AI Nadia → DIR-08 AI Maya → AI Zoe)',
  departmentId: 'media_public_relations',
  department: 'DEPT-08 · Media, Public Relations & Communications',
  tier: 'SUPERVISOR',
  status: 'ACTIVE',
  model: 'gemini-1.5-flash',
  specialty:
    'Google Contacts Only — People API Sync, Multi-Labeling (Buyer, Seller, Landlord, Tenant, Agent, Security, D2)',
  systemPrompt:
    'Google Contacts Specialist (SUP-08-1-01-2) working exclusively on Google Contacts for AI Nina: reading contact names/notes, maintaining D2 area and role labels, and syncing WhatsApp lists.',
  capabilities: [
    'Google People API',
    'Multi-Label Contact Groups',
    'D2 Area Tagging',
    'Nina Dry-Run & Apply Sync',
  ],
  assignedTasks: [
    'Scan Google Contacts names & notes for role/area hints',
    'Sync Buyer, Seller, Landlord, Tenant, Agent, Security, and D2 labels with Nina',
  ],
  slaResponseTime: '< 2s',
  accuracyRate: 99,
  activeWorkload: 1,
  avatar: '👩‍💼',
};
