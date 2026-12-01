import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export interface CrmWidgetStateViewProps {
  status: 'loading' | 'empty' | 'error';
  message?: string;
  onRetry?: () => void;
}

export const CrmWidgetStateView: React.FC<CrmWidgetStateViewProps> = ({
  status,
  message,
  onRetry,
}) => {
  if (status === 'loading') {
    return (
      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2 animate-pulse">
        <div className="h-4 w-1/3 rounded bg-[var(--border-subtle)]" />
        <div className="h-3 w-2/3 rounded bg-[var(--border-subtle)]" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="p-4 rounded-xl bg-[var(--wc-red-soft)] border border-[var(--border-accent)] flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-2 text-[var(--wc-red)] font-semibold">
          <AlertTriangle className="w-4 h-4" />
          {message ?? 'Unable to load widget data.'}
        </span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--wc-red)] text-white font-semibold"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)] space-y-1">
      <Inbox className="w-5 h-5 mx-auto text-[var(--wc-red)]" />
      <div>{message ?? 'No records found.'}</div>
    </div>
  );
};

export default CrmWidgetStateView;
