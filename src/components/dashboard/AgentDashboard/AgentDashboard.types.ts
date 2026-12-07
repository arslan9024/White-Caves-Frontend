// FILE: src/components/dashboard/AgentDashboard/AgentDashboard.types.ts
export interface AgentMetrics {
  totalLeads: number;
  hotLeads: number;
  conversionRate: number;
  avgResponseTime: string;
  weeklyTarget: string;
  weeklyAchieved: number;
}

export interface LeadStatusItem {
  name: string;
  value: number;
  color: string;
}

export interface FunnelStageItem {
  stage: string;
  count: number;
  percentage: number;
}

export interface DailyActivityItem {
  day: string;
  calls: number;
  viewings: number;
  messages: number;
  emails: number;
}

export interface TopLeadItem {
  id: number;
  name: string;
  property: string;
  budget: string;
  score: number;
  status: string;
  lastContact: string;
}

export interface AgentDashboardProps {
  agentId?: string;
}

export * from './AgentWorkspace.types';
