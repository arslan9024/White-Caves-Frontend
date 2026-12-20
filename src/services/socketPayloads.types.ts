/**
 * Shared Socket.io event payload and connection status types.
 * Extracted from socketService.ts to satisfy AEG-042 (< 300 lines).
 */

export interface MetaMessagePayload {
  id: string;
  conversationId: string;
  from: string;
  content: string;
  type: string;
  timestamp: Date;
  nlp?: { intent?: string; score?: number };
}

export interface MetaStatusPayload {
  messageId: string;
  dbId?: string;
  status: string;
  timestamp: Date;
  recipientId?: string;
  errors?: unknown[];
}

export interface LindaMessagePayload {
  id: string;
  from: string;
  body: string;
  timestamp: Date;
  hasMedia: boolean;
  type: string;
}

export interface LindaCampaignTelemetryPayload {
  campaignName: string;
  status: string;
  totalDispatched: number;
  skipped: number;
  dailyTarget: number;
  poolStatus?: Record<string, unknown>;
  recentLogs?: Array<Record<string, unknown>>;
  timestamp: Date | string;
}

export interface LindaHotLeadEscalationPayload {
  id: string;
  phone: string;
  name: string;
  category: string;
  project: string;
  unit?: string;
  inquiry: string;
  confidence: number;
  assignedAgent?: string;
  timestamp: Date | string;
}

export interface LindaConnectionStatePayload {
  account: string;
  status: 'connected' | 'disconnected' | 'reconnecting' | 'error';
  isConnected: boolean;
  timestamp: number;
}

export interface CrmNotificationPayload {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
}

export interface LeadUpdatedPayload {
  leadId: string;
  status: string;
  assignedTo?: string;
  score?: number;
  updatedBy?: string;
}

export interface ConversationUpdatedPayload {
  conversationId: string;
  status: string;
  assignedAgentId?: string;
  intent?: string;
  leadScore?: number;
}

export interface AgentPresencePayload {
  agentId: string;
  email: string;
  online: boolean;
  timestamp: Date;
}

export interface ServerToClientEvents {
  'whatsapp:meta:message': (payload: MetaMessagePayload) => void;
  'whatsapp:meta:status': (payload: MetaStatusPayload) => void;
  'whatsapp:linda:message': (payload: LindaMessagePayload) => void;
  'whatsapp:linda:campaign': (payload: LindaCampaignTelemetryPayload) => void;
  'whatsapp:linda:hot_lead': (payload: LindaHotLeadEscalationPayload) => void;
  'whatsapp:linda:connection_state': (payload: LindaConnectionStatePayload) => void;
  'notification:new': (payload: CrmNotificationPayload) => void;
  'lead:updated': (payload: LeadUpdatedPayload) => void;
  'lead:created': (payload: Record<string, unknown>) => void;
  'conversation:updated': (payload: ConversationUpdatedPayload) => void;
  'agent:presence': (payload: AgentPresencePayload) => void;
  pong: (data: { timestamp: Date }) => void;
}

export interface ClientToServerEvents {
  ping: () => void;
}

export type SocketStatus = 'disconnected' | 'connecting' | 'connected' | 'error';
export type StatusListener = (status: SocketStatus) => void;
