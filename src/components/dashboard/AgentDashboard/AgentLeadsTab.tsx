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
      <div data-testid="agent-leads-tab" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {(['All', ...LEAD_TYPES] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                border: `1px solid ${typeFilter === t ? '#EF4444' : border}`,
                backgroundColor: typeFilter === t ? 'rgba(239,68,68,0.12)' : cardBg,
                color: typeFilter === t ? '#EF4444' : 'inherit',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {t}
            </button>
          ))}
          <span style={{ width: 1, height: 20, backgroundColor: border, margin: '0 4px' }} />
          {(['All', ...LEAD_STAGES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStageFilter(s)}
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                border: `1px solid ${stageFilter === s ? '#0F172A' : border}`,
                backgroundColor: stageFilter === s ? (isDark ? '#1E293B' : '#0F172A') : cardBg,
                color: stageFilter === s ? '#FFFFFF' : 'inherit',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              padding: 32,
              textAlign: 'center',
              borderRadius: 10,
              border: `1px dashed ${border}`,
              color: muted,
            }}
          >
            <Users size={24} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
            <div style={{ fontSize: 14, fontWeight: 600 }}>No assigned leads match this filter</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {filtered.map((lead) => {
              const nextStage = getNextLeadStage(lead.stage);
              return (
                <div
                  key={lead.id}
                  style={{
                    padding: 16,
                    borderRadius: 10,
                    backgroundColor: cardBg,
                    border: `1px solid ${border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{lead.name}</span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        backgroundColor: `${STAGE_COLORS[lead.stage]}20`,
                        color: STAGE_COLORS[lead.stage],
                      }}
                    >
                      {lead.stage}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: muted }}>
                    {lead.leadType} {lead.community ? `· ${lead.community}` : ''}
                  </div>
                  {lead.budgetAed ? (
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{formatAed(lead.budgetAed)}</div>
                  ) : null}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <span style={{ fontSize: 12, color: muted, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Phone size={12} /> {lead.phone || 'No phone'}
                    </span>
                    {nextStage && (
                      <button
                        type="button"
                        onClick={() => void onAdvanceStage(lead.id, nextStage)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '4px 10px',
                          borderRadius: 6,
                          border: `1px solid ${border}`,
                          backgroundColor: 'transparent',
                          color: 'inherit',
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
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
