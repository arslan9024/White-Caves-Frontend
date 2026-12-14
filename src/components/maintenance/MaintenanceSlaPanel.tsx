import React from 'react';
import { AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';

export interface MaintenanceTicketSla {
  readonly ticketId: string;
  readonly unitCode: string;
  readonly priority: 'EMERGENCY' | 'URGENT' | 'ROUTINE';
  readonly slaRemainingMinutes: number;
  readonly breached: boolean;
}

export interface MaintenanceSlaPanelProps {
  tickets: readonly MaintenanceTicketSla[];
}

export const MaintenanceSlaPanel: React.FC<MaintenanceSlaPanelProps> = ({ tickets }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <Wrench className="h-5 w-5 text-red-500" />
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Maintenance SLA Monitor
        </h3>
      </div>

      {tickets.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">No active maintenance tickets.</p>
      ) : (
        <ul className="space-y-2">
          {tickets.map(t => (
            <li
              key={t.ticketId}
              className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
            >
              <div>
                <span className="font-medium text-slate-900 dark:text-white">{t.unitCode}</span>
                <span className="ms-2 text-xs text-slate-500">({t.priority})</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  t.breached ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {t.breached ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                {t.breached ? 'SLA Breached' : `${t.slaRemainingMinutes}m left`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
