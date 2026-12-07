// FILE: src/components/dashboard/AgentDashboard/AgentInventoryTab.tsx
import React, { useMemo, useState } from 'react';
import { Building2, Lock, Unlock } from 'lucide-react';
import type { Property } from '../../../services/propertiesAPI';
import { formatAed, maskDh2Property } from './AgentDashboard.fp';

interface AgentInventoryTabProps {
  properties: Property[];
  agentId: string;
  isDark: boolean;
}

export const AgentInventoryTab: React.FC<AgentInventoryTabProps> = React.memo(
  ({ properties, agentId, isDark }) => {
    const [search, setSearch] = useState('');

    const maskedList = useMemo(
      () =>
        properties
          .map((p) => maskDh2Property(p, agentId))
          .filter((p) => {
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return (
              p.title.toLowerCase().includes(q) ||
              p.community.toLowerCase().includes(q)
            );
          }),
      [properties, agentId, search]
    );

    const cardBg = isDark ? '#0F172A' : '#FFFFFF';
    const border = isDark ? '#1E293B' : '#E2E8F0';
    const muted = isDark ? '#94A3B8' : '#64748B';

    return (
      <div data-testid="agent-inventory-tab" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search DH2 inventory by title or community..."
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: `1px solid ${border}`,
            backgroundColor: cardBg,
            color: 'inherit',
            fontSize: 13,
            maxWidth: 360,
          }}
        />

        {maskedList.length === 0 ? (
          <div
            style={{
              padding: 32,
              textAlign: 'center',
              borderRadius: 10,
              border: `1px dashed ${border}`,
              color: muted,
            }}
          >
            <Building2 size={24} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
            <div style={{ fontSize: 14, fontWeight: 600 }}>No DH2 listings available</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12 }}>
            {maskedList.map((item) => (
              <div
                key={item.id}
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{item.title}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      backgroundColor: item.isAssignedToMe ? 'rgba(16,185,129,0.12)' : 'rgba(100,116,139,0.15)',
                      color: item.isAssignedToMe ? '#10B981' : muted,
                    }}
                  >
                    {item.isAssignedToMe ? <Unlock size={11} /> : <Lock size={11} />}
                    {item.isAssignedToMe ? 'Assigned' : 'AEG-043-P'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: muted }}>
                  {item.community} · {item.bedrooms ?? '-'} BR · {item.sqft ?? '-'} sqft
                </div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{formatAed(item.price)}</div>
                <div style={{ fontSize: 12, color: muted, borderTop: `1px solid ${border}`, paddingTop: 6, marginTop: 2 }}>
                  <div>Owner: {item.ownerDisplay}</div>
                  <div>Contact: {item.ownerPhoneDisplay}</div>
                  <div>Permit/Deed: {item.permitDisplay}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

AgentInventoryTab.displayName = 'AgentInventoryTab';
