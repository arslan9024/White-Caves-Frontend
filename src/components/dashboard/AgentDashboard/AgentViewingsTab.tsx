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
          className={`p-8 text-center rounded-[10px] border border-dashed ${
            isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
          }`}
        >
          <Calendar size={24} className="mx-auto mb-2 opacity-60" />
          <div className="text-sm font-semibold">No DH2 viewings scheduled</div>
        </div>
      );
    }

    return (
      <div
        data-testid="agent-viewings-tab"
        className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3"
      >
        {viewings.map(v => (
          <div
            key={v.id}
            className={`p-4 rounded-[10px] border flex flex-col gap-2 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="font-bold text-sm">{v.propertyTitle}</span>
              <span
                className={`text-[11px] font-bold uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
              >
                {v.status}
              </span>
            </div>
            <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Client: {v.clientName} · {v.community || 'Dubai Hills 2'}
            </div>
            <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {new Date(v.scheduledAt).toLocaleString()}
            </div>
            {v.status === 'scheduled' && (
              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => void onUpdateStatus(v.id, 'completed')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border-none bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                >
                  <CheckCircle2 size={12} /> Complete
                </button>
                <button
                  type="button"
                  onClick={() => void onUpdateStatus(v.id, 'cancelled')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border bg-transparent text-red-500 text-[11px] font-semibold cursor-pointer ${
                    isDark ? 'border-slate-800' : 'border-slate-200'
                  }`}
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
