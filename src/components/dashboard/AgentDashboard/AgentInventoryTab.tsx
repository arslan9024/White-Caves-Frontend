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
          .map(p => maskDh2Property(p, agentId))
          .filter(p => {
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return p.title.toLowerCase().includes(q) || p.community.toLowerCase().includes(q);
          }),
      [properties, agentId, search]
    );

    const cardBg = isDark ? '#0F172A' : '#FFFFFF';
    const border = isDark ? '#1E293B' : '#E2E8F0';
    const muted = isDark ? '#94A3B8' : '#64748B';

    return (
      <div data-testid="agent-inventory-tab" className="flex flex-col gap-4">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search DH2 inventory by title or community..."
          className={`px-3 py-2 rounded-lg border text-[13px] max-w-[360px] ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
          }`}
        />

        {maskedList.length === 0 ? (
          <div
            className={`p-8 text-center rounded-[10px] border border-dashed ${
              isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
            }`}
          >
            <Building2 size={24} className="mx-auto mb-2 opacity-60" />
            <div className="text-sm font-semibold">No DH2 listings available</div>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-3">
            {maskedList.map(item => (
              <div
                key={item.id}
                className={`p-4 rounded-[10px] border flex flex-col gap-1.5 ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex justify-between items-center gap-2">
                  <span className="font-bold text-sm">{item.title}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      item.isAssignedToMe
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : isDark
                          ? 'bg-slate-500/15 text-slate-400'
                          : 'bg-slate-500/15 text-slate-500'
                    }`}
                  >
                    {item.isAssignedToMe ? <Unlock size={11} /> : <Lock size={11} />}
                    {item.isAssignedToMe ? 'Assigned' : 'AEG-043-P'}
                  </span>
                </div>
                <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {item.community} · {item.bedrooms ?? '-'} BR · {item.sqft ?? '-'} sqft
                </div>
                <div className="text-sm font-bold">{formatAed(item.price)}</div>
                <div
                  className={`text-xs border-t pt-1.5 mt-0.5 ${
                    isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'
                  }`}
                >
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
