// FILE: src/components/dashboard/AgentDashboard/AgentDealsTab.tsx
import React, { useMemo, useState } from 'react';
import { Briefcase } from 'lucide-react';
import { formatAed } from './AgentDashboard.fp';
import type { AgentDeal, DealPipelineType } from './AgentDashboard.types';

interface AgentDealsTabProps {
  deals: AgentDeal[];
  isDark: boolean;
}

export const AgentDealsTab: React.FC<AgentDealsTabProps> = React.memo(({ deals, isDark }) => {
  const [pipeline, setPipeline] = useState<DealPipelineType | 'all'>('all');

  const filtered = useMemo(
    () => (pipeline === 'all' ? deals : deals.filter(d => d.pipeline === pipeline)),
    [deals, pipeline]
  );

  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? '#1E293B' : '#E2E8F0';
  const muted = isDark ? '#94A3B8' : '#64748B';

  return (
    <div data-testid="agent-deals-tab" className="flex flex-col gap-4">
      <div className="flex gap-2">
        {(['all', 'leasing', 'sales'] as const).map(p => (
          <button
            key={p}
            type="button"
            onClick={() => setPipeline(p)}
            className={`px-3 py-1.5 rounded-md border text-xs font-semibold capitalize cursor-pointer ${
              pipeline === p
                ? 'border-red-500 bg-red-500/10 text-red-500'
                : isDark
                  ? 'border-slate-800 bg-slate-900'
                  : 'border-slate-200 bg-white'
            }`}
          >
            {p === 'all' ? 'All Pipelines' : `${p} Pipeline`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div
          className={`p-8 text-center rounded-[10px] border border-dashed ${
            isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
          }`}
        >
          <Briefcase size={24} className="mx-auto mb-2 opacity-60" />
          <div className="text-sm font-semibold">No deals scoped to your broker ID</div>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
          {filtered.map(deal => (
            <div
              key={deal.id}
              className={`p-4 rounded-[10px] border flex flex-col gap-1.5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm">{deal.title}</span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    deal.pipeline === 'sales'
                      ? 'bg-red-500/10 text-red-500'
                      : 'bg-blue-500/10 text-blue-500'
                  }`}
                >
                  {deal.pipeline}
                </span>
              </div>
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {deal.propertyTitle || 'DH2 Unit'} {deal.clientName ? `· ${deal.clientName}` : ''}
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-[13px] font-bold">{formatAed(deal.amountAed)}</span>
                <span
                  className={`text-[11px] uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                >
                  {deal.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

AgentDealsTab.displayName = 'AgentDealsTab';
