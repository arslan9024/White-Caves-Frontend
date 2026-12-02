import React, { useState } from 'react';
import { Radio, ShieldAlert, Activity, RefreshCw, CheckCircle2, PauseCircle } from 'lucide-react';
import { useTheme } from '../../../../context/ThemeContext';
import { useLanguage } from '../../../../context/LanguageContext';
import useCurrency from '../../../../context/CurrencyContext';
import { notifyToast } from '../../../../utils/notifyToast';

interface FleetSimNode {
  id: string;
  label: string;
  status: 'ACTIVE' | 'BACKOFF' | 'PAUSED';
  sentToday: number;
  dailyCap: number;
  healthScore: number;
}

const INITIAL_FLEET: FleetSimNode[] = [
  {
    id: 'sim-01',
    label: 'DXB-SIM-01 (Primary)',
    status: 'ACTIVE',
    sentToday: 42,
    dailyCap: 80,
    healthScore: 98,
  },
  {
    id: 'sim-02',
    label: 'DXB-SIM-02 (DH2)',
    status: 'ACTIVE',
    sentToday: 31,
    dailyCap: 80,
    healthScore: 95,
  },
  {
    id: 'sim-03',
    label: 'DXB-SIM-03 (Backup)',
    status: 'BACKOFF',
    sentToday: 12,
    dailyCap: 60,
    healthScore: 76,
  },
];

export const NinaFleetGateAuditTab: React.FC = () => {
  const { isDark } = useTheme();
  const { language, isRTL } = useLanguage();
  const { formatPrice } = (useCurrency as any)();
  const theme = isDark ? 'dark' : 'light';

  const [fleet, setFleet] = useState<FleetSimNode[]>(INITIAL_FLEET);
  const [gate3PassRate] = useState(99.2);
  const [gate5PassRate] = useState(97.8);
  const [auditedTranscripts] = useState(148);
  const [recoveredPipelineAed] = useState(420000);

  const handleRefresh = () => {
    setFleet(prev => [...prev]);
    notifyToast('WhatsApp Fleet, Gate & Audit telemetry refreshed.', 'Telemetry Sync', 'info');
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      data-testid="nina-fleet-gate-audit-tab"
      style={{
        background: isDark ? '#0F172A' : '#FFFFFF',
        color: isDark ? '#F8FAFC' : '#0F172A',
        borderRadius: '12px',
        padding: '1.25rem',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Radio size={20} color="#EF4444" />
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {language === 'ar' ? 'أسطول واتساب وبوابات التدقيق' : 'WhatsApp Fleet, Gates & Audit'}
          </h3>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '8px',
            border: 'none',
            background: '#EF4444',
            color: '#FFFFFF',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Gate & Audit Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '1.25rem',
        }}
      >
        <div
          style={{
            padding: '1rem',
            borderRadius: '10px',
            background: isDark ? 'rgba(30,41,59,0.65)' : '#F8FAFC',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              opacity: 0.75,
            }}
          >
            <CheckCircle2 size={14} color="#10B981" /> Gate 3 (DNC & Consent)
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px' }}>
            {gate3PassRate}%
          </div>
        </div>
        <div
          style={{
            padding: '1rem',
            borderRadius: '10px',
            background: isDark ? 'rgba(30,41,59,0.65)' : '#F8FAFC',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              opacity: 0.75,
            }}
          >
            <ShieldAlert size={14} color="#EF4444" /> Gate 5 (Statutory & Drift)
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px' }}>
            {gate5PassRate}%
          </div>
        </div>
        <div
          style={{
            padding: '1rem',
            borderRadius: '10px',
            background: isDark ? 'rgba(30,41,59,0.65)' : '#F8FAFC',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              opacity: 0.75,
            }}
          >
            <Activity size={14} color="#38BDF8" /> Old Conversation Audit
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px' }}>
            {auditedTranscripts} • {formatPrice(recoveredPipelineAed)}
          </div>
        </div>
      </div>

      {/* Fleet SIM Nodes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {fleet.map(node => (
          <div
            key={node.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: isDark ? 'rgba(30,41,59,0.5)' : '#F8FAFC',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0'}`,
            }}
          >
            <div>
              <strong>{node.label}</strong>
              <div style={{ fontSize: '0.78rem', opacity: 0.75 }}>
                Sent: {node.sentToday}/{node.dailyCap} • Health: {node.healthScore}%
              </div>
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '999px',
                background:
                  node.status === 'ACTIVE' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                color: node.status === 'ACTIVE' ? '#10B981' : '#EF4444',
              }}
            >
              {node.status === 'ACTIVE' ? <CheckCircle2 size={12} /> : <PauseCircle size={12} />}
              {node.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NinaFleetGateAuditTab;
