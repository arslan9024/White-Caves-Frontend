// FILE: src/components/dashboard/AgentDashboard/AgentLeadsTab.tsx
import React, { useMemo, useState } from 'react';
import { ArrowRight, Phone, Users } from 'lucide-react';
import {
  LEAD_STAGES,
  LEAD_TYPES,
  filterLeadsByTypeAndStage,
  formatAed,
  getNextLeadStage,
} from './AgentDashboard.fp';
import type { AgentLead, LeadStage, LeadType } from './AgentDashboard.types';

interface AgentLeadsTabProps {
  leads: AgentLead[];
  isDark: boolean;
  onAdvanceStage: (leadId: string, nextStage: LeadStage) => Promise<void>;
}

const STAGE_COLORS: Record<LeadStage, string> = {
  Cold: '#64748B',
  Warm: '#F59E0B',
  Hot: '#EF4444',
  Closed: '#10B981',
};

export const AgentLeadsTab: React.FC<AgentLeadsTabProps> = React.memo(
  ({ leads, isDark, onAdvanceStage }) => {
    const [typeFilter, setTypeFilter] = useState<LeadType | 'All'>('All');
    const [stageFilter, setStageFilter] = useState<LeadStage | 'All'>('All');

    const filtered = useMemo(
      () => filterLeadsByTypeAndStage(leads, typeFilter, stageFilter),
      [leads, typeFilter, stageFilter]
    );

    const cardBg = isDark ? '#0F172A' : '#FFFFFF';
    const border = isDark ? '#1E293B' : '#E2E8F0';
    const muted = isDark ? '#94A3B8' : '#64748B';

    return (
      <div data-testid="agent-leads-tab" className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2 items-center">
          {(['All', ...LEAD_TYPES] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md border text-xs font-semibold cursor-pointer ${
                typeFilter === t
                  ? 'border-red-500 bg-red-500/10 text-red-500'
                  : isDark
                    ? 'border-slate-800 bg-slate-900'
                    : 'border-slate-200 bg-white'
              }`}
            >
              {t}
            </button>
          ))}
          <span className={`w-px h-5 mx-1 ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
          {(['All', ...LEAD_STAGES] as const).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setStageFilter(s)}
              className={`px-3 py-1.5 rounded-md border text-xs font-semibold cursor-pointer ${
                stageFilter === s
                  ? isDark
                    ? 'border-slate-900 bg-slate-800 text-white'
                    : 'border-slate-900 bg-slate-900 text-white'
                  : isDark
                    ? 'border-slate-800 bg-slate-900'
                    : 'border-slate-200 bg-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div
            className={`p-8 text-center rounded-[10px] border border-dashed ${
              isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            }`}
          >
            <Users size={24} className="mx-auto mb-2 opacity-60" />
            <div className="text-sm font-semibold">No assigned leads match this filter</div>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
            {filtered.map(lead => {
              const nextStage = getNextLeadStage(lead.stage);
              return (
                <div
                  key={lead.id}
                  className={`p-4 rounded-[10px] border flex flex-col gap-2 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">{lead.name}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-400">
                      {lead.stage}
                    </span>
                  </div>
                  <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {lead.leadType} {lead.community ? `· ${lead.community}` : ''}
                  </div>
                  {lead.budgetAed ? (
                    <div className="text-[13px] font-semibold">{formatAed(lead.budgetAed)}</div>
                  ) : null}
                  <div className="flex justify-between items-center mt-1">
                    <span
                      className={`text-xs flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                    >
                      <Phone size={12} /> {lead.phone || 'No phone'}
                    </span>
                    {nextStage && (
                      <button
                        type="button"
                        onClick={() => void onAdvanceStage(lead.id, nextStage)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border bg-transparent text-[11px] font-semibold cursor-pointer ${
                          isDark ? 'border-slate-800' : 'border-slate-200'
                        }`}
                      >
                        Move to {nextStage} <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);

AgentLeadsTab.displayName = 'AgentLeadsTab';
