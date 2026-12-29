import React from 'react';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { mapFaultToPresentation } from './faultPresentation.fp';

export interface SessionInvalidatedViewProps {
  phoneDigits: string;
  maskedPhone?: string | null;
  message?: string;
  onGeneratePairingCode: (phoneDigits: string) => void;
}

export const SessionInvalidatedView: React.FC<SessionInvalidatedViewProps> = ({
  phoneDigits,
  maskedPhone,
  message,
  onGeneratePairingCode,
}) => {
  const vm = mapFaultToPresentation('SESSION_INVALIDATED');

  return (
    <div className="rounded-xl border border-red-500/20 bg-white p-5 shadow-sm dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-red-500/10 p-2 text-red-500">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{vm.title}</h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${vm.badgeClass}`}
            >
              {maskedPhone || phoneDigits}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{vm.summary}</p>
          {message && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{message}</p>}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => onGeneratePairingCode(phoneDigits)}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
            >
              <KeyRound className="h-4 w-4" />
              {vm.ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
