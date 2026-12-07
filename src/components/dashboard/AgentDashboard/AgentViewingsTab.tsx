// FILE: src/components/dashboard/AgentDashboard/AgentViewingsTab.tsx
import React from 'react';
import { Calendar, CheckCircle2, XCircle } from 'lucide-react';
import type { AgentViewing, ViewingStatus } from './AgentDashboard.types';

interface AgentViewingsTabProps {
  viewings: AgentViewing[];
  isDark: boolean;
  onUpdateStatus: (viewingId: string, status: ViewingStatus) => Promise<void>;
}

export const AgentViewingsTab: React.FC<AgentViewingsTabProps> = React.memo(
  ({ viewings, isDark, onUpdateStatus }) => {
    const cardBg = isDark ? '#0F172A' : '#FFFFFF';
    const border = isDark ? '#1E293B' : '#E2E8F0';
    const muted = isDark ? '#94A3B8' : '#64748B';

    if (viewings.length === 0) {
      return (
        <div
          data-testid="agent-viewings-tab"
          style={{
            padding: 32,
            textAlign: 'center',
            borderRadius: 10,
            border: `1px dashed ${border}`,
            color: muted,
          }}
        >
          <Calendar size={24} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
          <div style={{ fontSize: 14, fontWeight: 600 }}>No DH2 viewings scheduled</div>
        </div>
      );
    }

    return (
      <div
        data-testid="agent-viewings-tab"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}
      >
        {viewings.map((v) => (
          <div
            key={v.id}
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
              <span style={{ fontWeight: 700, fontSize: 14 }}>{v.propertyTitle}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase' }}>
                {v.status}
              </span>
            </div>
            <div style={{ fontSize: 12, color: muted }}>
              Client: {v.clientName} · {v.community || 'Dubai Hills 2'}
            </div>
            <div style={{ fontSize: 12, color: muted }}>
              {new Date(v.scheduledAt).toLocaleString()}
            </div>
            {v.status === 'scheduled' && (
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => void onUpdateStatus(v.id, 'completed')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '5px 10px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: '#10B981',
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <CheckCircle2 size={12} /> Complete
                </button>
                <button
                  type="button"
                  onClick={() => void onUpdateStatus(v.id, 'cancelled')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '5px 10px',
                    borderRadius: 6,
                    border: `1px solid ${border}`,
                    backgroundColor: 'transparent',
                    color: '#EF4444',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <XCircle size={12} /> Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }
);

AgentViewingsTab.displayName = 'AgentViewingsTab';
