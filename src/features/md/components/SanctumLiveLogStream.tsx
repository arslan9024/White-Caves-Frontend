import React, { FC, useState } from 'react';
import { Terminal } from 'lucide-react';
import { maskSensitiveText } from '../mdPrivacyOverride.fp';

export interface SanctumLogEvent {
  readonly id: string;
  readonly severity: 'INFO' | 'WARN' | 'ERROR';
  readonly actor: string;
  readonly message: string;
  readonly timestamp: string;
}

export interface SanctumLiveLogStreamProps {
  readonly logs: readonly SanctumLogEvent[];
  readonly masked: boolean;
}

export const SanctumLiveLogStream: FC<SanctumLiveLogStreamProps> = ({ logs, masked }) => {
  const [filter, setFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');

  const visibleLogs = logs
    .filter(l => filter === 'ALL' || l.severity === filter)
    .slice(0, 50);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#E31E24]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Sanctum Live Log Stream
          </h2>
        </div>
        <div className="flex gap-1">
          {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map(sev => (
            <button
              key={sev}
              type="button"
              onClick={() => setFilter(sev)}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                filter === sev
                  ? 'bg-[#E31E24] text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-200">
        {visibleLogs.length === 0 ? (
          <p className="text-slate-500">No log events matching filter.</p>
        ) : (
          visibleLogs.map(log => (
            <div key={log.id} className="flex items-start gap-2">
              <span className="text-slate-500">{log.timestamp}</span>
              <span className="text-[#E31E24]">[{log.severity}]</span>
              <span className="text-slate-300">{maskSensitiveText(log.actor, masked, 3)}:</span>
              <span className="text-slate-100">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
