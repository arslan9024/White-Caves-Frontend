// src/components/crm/NinaWhatsAppBotCRM/whatsAppFleetGateAudit.types.ts

export interface FleetNode {
  id: string;
  label: string;
  status: 'ONLINE' | 'DEGRADED' | 'RATE_LIMITED';
  queueDepth: number;
  dailyBudgetAed: number;
}

export interface GateCheck {
  id: string;
  nameEn: string;
  nameAr: string;
  passed: boolean;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}
