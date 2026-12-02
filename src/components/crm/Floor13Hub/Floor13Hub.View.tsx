import React from 'react';
import { Building2, ShieldCheck, Activity, TrendingUp } from 'lucide-react';
import { getFloor13HubState } from './Floor13Hub.logic';
import { floor13Styles } from './Floor13Hub.style';

export interface Floor13HubViewProps {
  onNavigate?: (route: string) => void;
}

export const Floor13HubView: React.FC<Floor13HubViewProps> = ({ onNavigate }) => {
  const { kpis, sanctum, totalPipelineAed } = getFloor13HubState();

  return (
    <section className={floor13Styles.container} aria-label="Floor 13 MD Executive Command Center">
      <header className={floor13Styles.header}>
        <div>
          <h1 className={floor13Styles.title}>Floor 13 — MD Executive Command Center</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            DAMAC Hills 2 Leasing KPIs · Linda · Campaigns · AICC-Sanctum
          </p>
        </div>
        <span className={floor13Styles.badge}>
          <ShieldCheck className="w-4 h-4" />
          Pipeline: AED {totalPipelineAed.toLocaleString('en-AE')}
        </span>
      </header>

      <div className={floor13Styles.bentoGrid}>
        {kpis.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate?.(item.route)}
            className={`${floor13Styles.bentoCard} text-left`}
          >
            <div className="text-xs font-medium text-[var(--text-muted)]">{item.label}</div>
            <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{item.value}</div>
            <div className="mt-1 text-xs text-[var(--text-secondary)]">{item.sublabel}</div>
          </button>
        ))}
      </div>

      <div className={floor13Styles.sanctumGrid}>
        <div className={floor13Styles.sanctumCard}>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Activity className="w-4 h-4 text-[var(--wc-red)]" />
            Linda &amp; Co-Broking
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {sanctum.lindaThreadsOpen} active WhatsApp threads · {sanctum.coBrokingAgentD2Matches}{' '}
            Agent D2 matches (Imran campaign isolated)
          </p>
        </div>

        <div className={floor13Styles.sanctumCard}>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="w-4 h-4 text-[var(--wc-red)]" />
            Campaigns &amp; Portal XML
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            ROI: {sanctum.campaignRoiPercent}% · {sanctum.portalXmlSyncStatus}
          </p>
        </div>

        <div className={floor13Styles.sanctumCard}>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Building2 className="w-4 h-4 text-[var(--wc-red)]" />
            AICC-Sanctum Status
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {sanctum.activeSupervisors} Supervisors online · 1-12-108 MESH_TOPOLOGY Protocol active
          </p>
        </div>
      </div>
    </section>
  );
};

export default Floor13HubView;
