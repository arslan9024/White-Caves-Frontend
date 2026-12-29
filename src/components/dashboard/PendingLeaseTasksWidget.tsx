import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CalendarClock, CheckCircle2, FileText, RefreshCw } from 'lucide-react';
import { authFetch } from '@/utils/authFetch';

export interface PendingLeaseTask {
  id: string;
  kind: 'cheque_deposit' | 'lease_renewal';
  urgency: 'overdue' | 'due_soon' | 'this_week' | 'upcoming';
  dueDate: string;
  title: string;
  subtitle: string;
  leaseId: string;
  pdcId?: string;
  amountAED?: number;
  chequeNumber?: string;
  bankName?: string;
  status: string;
}

interface PendingTasksSummary {
  total: number;
  overdue: number;
  dueSoon: number;
  thisWeek: number;
}

const URGENCY_BADGE: Record<PendingLeaseTask['urgency'], { label: string; className: string }> = {
  overdue: {
    label: 'Overdue',
    className: 'bg-red-100 text-red-700 border-red-200',
  },
  due_soon: {
    label: 'Due Today / Tomorrow',
    className: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  this_week: {
    label: 'This Week',
    className: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  upcoming: {
    label: 'Upcoming',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const PendingLeaseTasksWidget: React.FC = () => {
  const [tasks, setTasks] = useState<PendingLeaseTask[]>([]);
  const [summary, setSummary] = useState<PendingTasksSummary>({
    total: 0,
    overdue: 0,
    dueSoon: 0,
    thisWeek: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/leases/pending-tasks');
      if (!res.ok) {
        throw new Error(`Failed to load pending tasks (${res.status})`);
      }
      const json = (await res.json()) as {
        data?: PendingLeaseTask[];
        summary?: PendingTasksSummary;
      };
      setTasks(json.data ?? []);
      setSummary(
        json.summary ?? {
          total: json.data?.length ?? 0,
          overdue: 0,
          dueSoon: 0,
          thisWeek: 0,
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load pending tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const handleMarkChequeDeposited = async (task: PendingLeaseTask) => {
    if (!task.pdcId) return;
    setUpdatingId(task.id);
    try {
      const res = await authFetch(`/api/leases/${task.leaseId}/pdc/${task.pdcId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cleared' }),
      });
      if (res.ok) {
        setTasks(prev => prev.filter(item => item.id !== task.id));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section
      aria-label="Pending Cheque Deposits and Tenancy Renewals"
      className="mx-6 mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-red-500" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Pending Cheque Deposits &amp; Tenancy Renewals
            </h2>
            <p className="text-xs text-slate-500">
              {summary.total} pending · {summary.overdue} overdue · {summary.dueSoon} due
              today/tomorrow · {summary.thisWeek} this week
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadTasks()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>All cheque deposits and tenancy renewals are up to date.</span>
        </div>
      )}

      {tasks.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100">
          {tasks.slice(0, 8).map(task => {
            const badge = URGENCY_BADGE[task.urgency];
            const formattedDate = new Date(task.dueDate).toLocaleDateString('en-AE', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
            return (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-900">
                      <FileText className="h-3.5 w-3.5 text-slate-400" />
                      {task.title}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {task.subtitle} · Due {formattedDate}
                    {task.amountAED ? ` · AED ${task.amountAED.toLocaleString()}` : ''}
                  </p>
                </div>

                {task.kind === 'cheque_deposit' && task.pdcId && (
                  <button
                    type="button"
                    disabled={updatingId === task.id}
                    onClick={() => void handleMarkChequeDeposited(task)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {updatingId === task.id ? 'Updating...' : 'Mark Deposited'}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
