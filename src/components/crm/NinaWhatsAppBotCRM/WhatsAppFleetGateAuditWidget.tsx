import React, { useState } from 'react';
import { Radio, ShieldAlert, FileCheck2, Activity, RefreshCw } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import useCurrency from '../../../context/CurrencyContext';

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

const INITIAL_FLEET: FleetNode[] = [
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

const INITIAL_GATES: GateCheck[] = [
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

const INITIAL_AUDIT: AuditEntry[] = [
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

export const WhatsAppFleetGateAuditWidget: React.FC = () => {
  const { isDark } = useTheme();
  const { language } = useLanguage();
  const { formatPrice } = (useCurrency as any)();
  const isRtl = language === 'ar';

  const [fleet] = useState<FleetNode[]>(INITIAL_FLEET);
  const [gates] = useState<GateCheck[]>(INITIAL_GATES);
  const [audit, setAudit] = useState<AuditEntry[]>(INITIAL_AUDIT);

  const bgCard = isDark ? '#0F172A' : '#FFFFFF';
  const bgSub = isDark ? '#1E293B' : '#F8FAFC';
  const textPrimary = isDark ? '#FFFFFF' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';
  const borderCol = isDark ? '#334155' : '#E2E8F0';

  const handleRefreshAudit = () => {
    setAudit(prev => [
      {
        id: `aud-${Date.now()}`,
        actor: 'SQD-04-1-01-1',
        action: isRtl ? 'تحديث فحص الأسطول والبوابات' : 'Manual Fleet & Gate telemetry sync',
        timestamp: new Date().toTimeString().slice(0, 8),
      },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="whatsapp-fleet-gate-audit-widget"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1rem',
        color: textPrimary,
      }}
    >
      {/* Fleet Widget */}
      <div
        style={{
          background: bgCard,
          border: `1px solid ${borderCol}`,
          borderRadius: '12px',
          padding: '1rem',
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}
        >
          <Radio size={18} color="#EF4444" />
          <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>
            {isRtl ? 'أسطول واتساب المباشر' : 'Live WhatsApp Fleet'}
          </h4>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {fleet.map(node => (
            <div
              key={node.id}
              style={{
                background: bgSub,
                border: `1px solid ${borderCol}`,
                borderRadius: '8px',
                padding: '0.6rem 0.75rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.8rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>{node.label}</div>
                <div style={{ color: textMuted }}>
                  {isRtl ? 'الميزانية:' : 'Budget:'} {formatPrice(node.dailyBudgetAed)}
                </div>
              </div>
              <span
                style={{
                  padding: '0.2rem 0.5rem',
                  borderRadius: '6px',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  background: node.status === 'ONLINE' ? '#0F172A' : '#EF4444',
                  color: '#FFFFFF',
                }}
              >
                {node.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gate Widget */}
      <div
        style={{
          background: bgCard,
          border: `1px solid ${borderCol}`,
          borderRadius: '12px',
          padding: '1rem',
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}
        >
          <ShieldAlert size={18} color="#EF4444" />
          <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>
            {isRtl ? 'بوابات الامتثال' : 'Statutory & Safety Gates'}
          </h4>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {gates.map(gate => (
            <div
              key={gate.id}
              style={{
                background: bgSub,
                border: `1px solid ${borderCol}`,
                borderRadius: '8px',
                padding: '0.6rem 0.75rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.8rem',
              }}
            >
              <span>{isRtl ? gate.nameAr : gate.nameEn}</span>
              <FileCheck2 size={16} color={gate.passed ? '#10B981' : '#EF4444'} />
            </div>
          ))}
        </div>
      </div>

      {/* Audit Widget */}
      <div
        style={{
          background: bgCard,
          border: `1px solid ${borderCol}`,
          borderRadius: '12px',
          padding: '1rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#EF4444" />
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>
              {isRtl ? 'سجل التدقيق' : 'Live Audit Trail'}
            </h4>
          </div>
          <button
            type="button"
            onClick={handleRefreshAudit}
            aria-label="Sync Audit"
            style={{
              background: 'transparent',
              border: `1px solid ${borderCol}`,
              borderRadius: '6px',
              padding: '0.25rem 0.5rem',
              color: textPrimary,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.75rem',
            }}
          >
            <RefreshCw size={13} />
            {isRtl ? 'تحديث' : 'Sync'}
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          {audit.map(entry => (
            <div
              key={entry.id}
              style={{
                background: bgSub,
                border: `1px solid ${borderCol}`,
                borderRadius: '8px',
                padding: '0.5rem 0.75rem',
                fontSize: '0.78rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', color: textMuted }}>
                <strong>{entry.actor}</strong>
                <span>{entry.timestamp}</span>
              </div>
              <div style={{ marginTop: '0.2rem' }}>{entry.action}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WhatsAppFleetGateAuditWidget;
