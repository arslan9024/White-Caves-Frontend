// FILE: src/components/crm/AiAssistantManager/AiamsTelemetryDispatchBar.tsx
// Live agent heartbeat indicators, tokenGovernor circuit-breaker metrics,
// and 1-click task dispatch for Lead Gen & Outreach Dispatch (AEG-042 <350 lines).
import React, { useState } from 'react';
import { Activity, Cpu, Send, Sparkles } from 'lucide-react';

export interface AiamsTelemetryDispatchBarProps {
  activeAgentsCount: number;
  onDispatchTask?: (taskType: 'LEAD_GEN' | 'OUTREACH_DISPATCH') => void;
}

export const AiamsTelemetryDispatchBar: React.FC<AiamsTelemetryDispatchBarProps> = ({
  activeAgentsCount,
  onDispatchTask,
}) => {
  const [lastDispatched, setLastDispatched] = useState<string | null>(null);

  const handleDispatch = (taskType: 'LEAD_GEN' | 'OUTREACH_DISPATCH') => {
    setLastDispatched(taskType === 'LEAD_GEN' ? 'Lead Gen' : 'Outreach Dispatch');
    onDispatchTask?.(taskType);
  };

  return (
    <div
      data-testid="aiams-telemetry-dispatch-bar"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
          <Activity className="h-4 w-4" />
          Heartbeat: {activeAgentsCount} Agents Online
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
          <Cpu className="h-4 w-4 text-red-500" />
          tokenGovernor: Circuit Closed (AED 12.40 / 150.00 daily cap)
        </span>
        {lastDispatched && (
          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
            Dispatched: {lastDispatched}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="aiams-dispatch-lead-gen"
          onClick={() => handleDispatch('LEAD_GEN')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
        >
          <Sparkles className="h-3.5 w-3.5 text-red-400" />
          1-Click Lead Gen
        </button>
        <button
          type="button"
          data-testid="aiams-dispatch-outreach"
          onClick={() => handleDispatch('OUTREACH_DISPATCH')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
        >
          <Send className="h-3.5 w-3.5" />
          Outreach Dispatch
        </button>
      </div>
    </div>
  );
};
