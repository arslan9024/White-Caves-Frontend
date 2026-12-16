// src/components/crm/NinaWhatsAppBotCRM/whatsAppFleetGateAudit.data.ts
import type { AuditEntry, FleetNode, GateCheck } from './whatsAppFleetGateAudit.types';

export const INITIAL_FLEET: FleetNode[] = [
  {
    id: 'wa-node-01',
    label: 'NINA-PRIMARY-DXB',
    status: 'ONLINE',
    queueDepth: 3,
    dailyBudgetAed: 1200,
  },
  {
    id: 'wa-node-02',
    label: 'NINA-LEASING-02',
    status: 'ONLINE',
    queueDepth: 1,
    dailyBudgetAed: 850,
  },
  {
    id: 'wa-node-03',
    label: 'NINA-OFFPLAN-03',
    status: 'RATE_LIMITED',
    queueDepth: 0,
    dailyBudgetAed: 400,
  },
];

export const INITIAL_GATES: GateCheck[] = [
  {
    id: 'gate-optin',
    nameEn: 'WhatsApp Opt-In Consent Gate',
    nameAr: 'بوابة موافقة العميل على واتساب',
    passed: true,
  },
  {
    id: 'gate-dld',
    nameEn: 'DLD / RERA Trakheesi Permit Gate',
    nameAr: 'بوابة تصريح دائرة الأراضي والأملاك',
    passed: true,
  },
  {
    id: 'gate-ratelimit',
    nameEn: 'Zero-Loop Anti-Abuse Guard',
    nameAr: 'حماية منع التكرار التلقائي',
    passed: true,
  },
];

export const INITIAL_AUDIT: AuditEntry[] = [
  {
    id: 'aud-1',
    actor: 'SQD-04-1-01-1',
    action: 'Approved Nina draft-001 (DXB-MARINA-402)',
    timestamp: '14:22:08',
  },
  {
    id: 'aud-2',
    actor: 'SQD-04-1-01-2',
    action: 'Gate check passed: DLD Trakheesi #88210',
    timestamp: '14:19:44',
  },
];
