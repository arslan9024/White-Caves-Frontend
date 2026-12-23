import React from 'react';
import { Building2, CheckCircle2, FileCheck2, TrendingUp, Users } from 'lucide-react';
import { formatAedCompact } from './hubSelectors.fp';
import type { HubKpis } from './hq.types';

interface HubExecutiveHeaderProps {
  kpis: HubKpis;
  dataSource: 'LIVE' | 'FALLBACK';
}

export const HubExecutiveHeader: React.FC<HubExecutiveHeaderProps> = ({ kpis, dataSource }) => {
  const cards = [
    { label: 'Active Staff', value: String(kpis.activeStaff), icon: Users },
    { label: 'Active Deals', value: String(kpis.activeDeals), icon: FileCheck2 },
    { label: 'EBITDA (YTD)', value: formatAedCompact(kpis.ebitdaAed), icon: TrendingUp },
    { label: 'Compliance', value: `${kpis.complianceScore.toFixed(1)}%`, icon: CheckCircle2 },
  ];

  return (
    <header
      data-testid="hub-executive-header"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#E31E24] text-white flex items-center justify-center">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              White Caves HQ — 13-Floor Human Tower
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              md.whitecaves.com/white-caves-hq · Executive Command
            </p>
          </div>
        </div>
        <span
          data-testid="hq-data-source-badge"
          className="px-2.5 py-1 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
        >
          {dataSource === 'LIVE' ? 'LIVE TELEMETRY' : 'FALLBACK TELEMETRY'}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-[#E31E24]" />
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">{value}</div>
          </div>
        ))}
      </div>
    </header>
  );
};
