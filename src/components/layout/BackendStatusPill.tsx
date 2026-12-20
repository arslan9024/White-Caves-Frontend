import React from 'react';
import { Activity, RefreshCw, WifiOff } from 'lucide-react';
import { useBackendReadiness } from '../../hooks/useBackendReadiness';

const STATUS_META = {
  online: {
    label: 'Ready',
    dotClass: 'bg-emerald-500',
    pillClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    Icon: Activity,
  },
  restarting: {
    label: 'Restarting',
    dotClass: 'bg-amber-500 animate-pulse',
    pillClass: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
    Icon: RefreshCw,
  },
  offline: {
    label: 'Offline',
    dotClass: 'bg-red-500',
    pillClass: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    Icon: WifiOff,
  },
  checking: {
    label: 'Checking',
    dotClass: 'bg-slate-400 animate-pulse',
    pillClass: 'border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-400',
    Icon: RefreshCw,
  },
} as const;

export const BackendStatusPill: React.FC = () => {
  const { status, port, latencyMs, retryNow } = useBackendReadiness();
  const meta = STATUS_META[status] ?? STATUS_META.checking;
  const { Icon } = meta;

  const title =
    latencyMs !== null
      ? `Backend :${port} — ${meta.label} (${latencyMs}ms). Click to re-check.`
      : `Backend :${port} — ${meta.label}. Click to re-check.`;

  return (
    <button
      type="button"
      onClick={retryNow}
      title={title}
      data-testid="backend-status-pill"
      data-status={status}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${meta.pillClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
      <Icon size={12} className={status === 'restarting' ? 'animate-spin' : ''} />
      <span>
        :{port} {meta.label}
      </span>
    </button>
  );
};

export default BackendStatusPill;
