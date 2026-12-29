import React from 'react';
import { RefreshCw, Terminal } from 'lucide-react';
import { mapFaultToPresentation } from './faultPresentation.fp';

export interface BrowserCrashRecoveryViewProps {
  phoneDigits: string;
  attempt?: number;
  maxAttempts?: number;
  stage?: 'INITIALIZING' | 'SYNCING' | 'READY' | 'FAILED';
  isRecovering?: boolean;
  onForceRelaunch: (phoneDigits: string) => void;
}

export const BrowserCrashRecoveryView: React.FC<BrowserCrashRecoveryViewProps> = ({
  phoneDigits,
  attempt = 0,
  maxAttempts = 3,
  stage = 'INITIALIZING',
  isRecovering = false,
  onForceRelaunch,
}) => {
  const vm = mapFaultToPresentation('BROWSER_CRASH');

  return (
    <div className="rounded-xl border border-amber-500/20 bg-white p-5 shadow-sm dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-amber-500/10 p-2 text-amber-500">
          <Terminal className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{vm.title}</h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${vm.badgeClass}`}
            >
              Attempt {attempt}/{maxAttempts}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{vm.summary}</p>
          <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-200">
            DOM / Worker Stage: <span className="uppercase">{stage}</span>
          </p>
          <div className="mt-4">
            <button
              type="button"
              disabled={isRecovering}
              onClick={() => onForceRelaunch(phoneDigits)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
            >
              <RefreshCw className={`h-4 w-4 ${isRecovering ? 'animate-spin' : ''}`} />
              {vm.ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
