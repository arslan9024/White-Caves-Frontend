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
    () => (pipeline === 'all' ? deals : deals.filter((d) => d.pipeline === pipeline)),
    [deals, pipeline]
  );

  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? '#1E293B' : '#E2E8F0';
  const muted = isDark ? '#94A3B8' : '#64748B';

  return (
    <div data-testid="agent-deals-tab" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {(['all', 'leasing', 'sales'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPipeline(p)}
            style={{
              padding: '6px 12px',
              borderRadius: 6,
              border: `1px solid ${pipeline === p ? '#EF4444' : border}`,
              backgroundColor: pipeline === p ? 'rgba(239,68,68,0.12)' : cardBg,
              color: pipeline === p ? '#EF4444' : 'inherit',
              fontSize: 12,
              fontWeight: 600,
              textTransform: 'capitalize',
              cursor: 'pointer',
            }}
          >
            {p === 'all' ? 'All Pipelines' : `${p} Pipeline`}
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
          <Briefcase size={24} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
          <div style={{ fontSize: 14, fontWeight: 600 }}>No deals scoped to your broker ID</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {filtered.map((deal) => (
            <div
              key={deal.id}
              style={{
                padding: 16,
                borderRadius: 10,
                backgroundColor: cardBg,
                border: `1px solid ${border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{deal.title}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    backgroundColor: deal.pipeline === 'sales' ? 'rgba(239,68,68,0.12)' : 'rgba(59,130,246,0.12)',
                    color: deal.pipeline === 'sales' ? '#EF4444' : '#3B82F6',
                    textTransform: 'uppercase',
                  }}
                >
                  {deal.pipeline}
                </span>
              </div>
              <div style={{ fontSize: 12, color: muted }}>
                {deal.propertyTitle || 'DH2 Unit'} {deal.clientName ? `· ${deal.clientName}` : ''}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>{formatAed(deal.amountAed)}</span>
                <span style={{ fontSize: 11, color: muted, textTransform: 'uppercase' }}>{deal.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

AgentDealsTab.displayName = 'AgentDealsTab';
