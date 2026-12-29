import React, { useState } from 'react';
import { Radio, ShieldAlert, Activity, RefreshCw, CheckCircle2, PauseCircle } from 'lucide-react';
import { useTheme } from '../../../../context/ThemeContext';
import { useLanguage } from '../../../../context/LanguageContext';
import { useGlobalCurrency } from '../../../../context/CurrencyContext';
import { notifyToast } from '../../../../utils/notifyToast';
import './NinaFleetGateAuditTab.css';

interface FleetSimNode {
  phoneDigits: string;
  label: string;
  status: 'ACTIVE' | 'BACKOFF' | 'PAUSED';
  sentToday: number;
  dailyCap: number;
  healthScore: number;
}

const INITIAL_FLEET: FleetSimNode[] = [
  {
    phoneDigits: '971505760056',
    label: '***0056 (Primary)',
    status: 'ACTIVE',
    sentToday: 42,
    dailyCap: 80,
    healthScore: 98,
  },
  {
    phoneDigits: '971505110636',
    label: '***0636 (DH2)',
    status: 'ACTIVE',
    sentToday: 31,
    dailyCap: 80,
    healthScore: 95,
  },
  {
    phoneDigits: '971563616136',
    label: '***6136 (Backup)',
    status: 'BACKOFF',
    sentToday: 12,
    dailyCap: 60,
    healthScore: 76,
  },
];

export const NinaFleetGateAuditTab: React.FC = () => {
  const { isDark } = useTheme();
  const { language, isRTL } = useLanguage();
  const { formatPrice } = useGlobalCurrency();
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
      className={`nfga nfga--${theme}`}
    >
      {/* 1. Header */}
      <div className="nfga__header">
        <div className="nfga__title-row">
          <Radio size={20} color="#EF4444" />
          <h3 className="nfga__title">
            {language === 'ar' ? 'أسطول واتساب وبوابات التدقيق' : 'WhatsApp Fleet, Gates & Audit'}
          </h3>
        </div>
        <button type="button" onClick={handleRefresh} className="nfga__refresh">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* 2. Gate & Audit Summary Cards */}
      <div className="nfga__cards">
        <div className="nfga__card">
          <div className="nfga__card-label">
            <CheckCircle2 size={14} color="#10B981" /> Gate 3 (DNC & Consent)
          </div>
          <div className="nfga__card-value">{gate3PassRate}%</div>
        </div>
        <div className="nfga__card">
          <div className="nfga__card-label">
            <ShieldAlert size={14} color="#EF4444" /> Gate 5 (Statutory & Drift)
          </div>
          <div className="nfga__card-value">{gate5PassRate}%</div>
        </div>
        <div className="nfga__card">
          <div className="nfga__card-label">
            <Activity size={14} color="#38BDF8" /> Old Conversation Audit
          </div>
          <div className="nfga__card-value">
            {auditedTranscripts} • {formatPrice(recoveredPipelineAed)}
          </div>
        </div>
      </div>

      {/* 3. Fleet SIM Nodes (ordered via findIndex(phoneDigits)) */}
      <div className="nfga__fleet">
        {fleet.map(node => {
          const slotIndex = fleet.findIndex(item => item.phoneDigits === node.phoneDigits);
          return (
            <div key={node.phoneDigits} className="nfga__node">
              <div>
                <strong>
                  Slot #{slotIndex + 1} · {node.label}
                </strong>
                <div className="nfga__node-meta">
                  Sent: {node.sentToday}/{node.dailyCap} • Health: {node.healthScore}%
                </div>
              </div>
              <span
                className={`nfga__badge${node.status === 'ACTIVE' ? ' nfga__badge--active' : ''}`}
              >
                {node.status === 'ACTIVE' ? <CheckCircle2 size={12} /> : <PauseCircle size={12} />}
                {node.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NinaFleetGateAuditTab;
