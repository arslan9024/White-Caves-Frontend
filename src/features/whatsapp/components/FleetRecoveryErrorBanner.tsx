/**
 * FleetRecoveryErrorBanner.tsx — Dismissible diagnostic banner for WhatsApp Fleet
 * browser launch and sessionId errors with 1-click Retry Recovery and AEG-043-P masking.
 * AEG-042 (<350 lines) | AEG-043-P (Masked phone display)
 */

import React from 'react';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import type { FleetRecoveryDiagnosticError } from '../hooks/useFleetRecoveryDiagnostics';

export interface FleetRecoveryErrorBannerProps {
  error: FleetRecoveryDiagnosticError | null;
  retrying?: boolean;
  onRetry: (sessionId: string) => void;
  onDismiss: () => void;
}

export const FleetRecoveryErrorBanner: React.FC<FleetRecoveryErrorBannerProps> = ({
  error,
  retrying = false,
  onRetry,
  onDismiss,
}) => {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="mb-3 flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <div className="space-y-0.5">
            <div className="font-semibold">
              Fleet Recovery Error ({error.maskedPhone}) ·{' '}
              <span className="font-mono text-[11px]">{error.errorCode}</span>
            </div>
            <p className="text-red-800 dark:text-red-300">{error.message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss recovery error"
          className="rounded p-1 text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={retrying}
          onClick={() => onRetry(error.sessionId)}
          className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${retrying ? 'animate-spin' : ''}`} />
          {retrying ? 'Retrying...' : 'Retry Recovery'}
        </button>
      </div>
    </div>
  );
};
