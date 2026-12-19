import React from 'react';
import { CheckCircle2, FileCheck2, KeyRound, Zap } from 'lucide-react';

export interface EjariHandoverChecklistProps {
  leaseNumber: string;
  ejariNumber?: string | null;
  dewaActivationNumber?: string | null;
  keyHandoverSignedAt?: string | null;
  onCompleteHandover?: () => void;
}

export const EjariHandoverChecklist: React.FC<EjariHandoverChecklistProps> = ({
  leaseNumber,
  ejariNumber,
  dewaActivationNumber,
  keyHandoverSignedAt,
  onCompleteHandover,
}) => {
  const readyForKeys = Boolean(ejariNumber && dewaActivationNumber);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Stage 7 — Ejari, DEWA &amp; Key Handover Gate
          </h3>
          <p className="text-xs text-slate-500">Lease Ref: {leaseNumber}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            keyHandoverSignedAt
              ? 'bg-emerald-50 text-emerald-700'
              : readyForKeys
                ? 'bg-blue-50 text-blue-700'
                : 'bg-slate-100 text-slate-600'
          }`}
        >
          <KeyRound className="h-3.5 w-3.5" />
          {keyHandoverSignedAt
            ? 'Keys Handed Over'
            : readyForKeys
              ? 'Ready for Handover'
              : 'Gate Blocked'}
        </span>
      </div>

      <ul className="mb-4 space-y-2 text-sm">
        <li className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
          <span className="inline-flex items-center gap-2 text-slate-700">
            <FileCheck2 className="h-4 w-4 text-slate-500" />
            Ejari Certificate
          </span>
          <span className="font-medium text-slate-900">
            {ejariNumber || 'Pending Registration'}
          </span>
        </li>
        <li className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
          <span className="inline-flex items-center gap-2 text-slate-700">
            <Zap className="h-4 w-4 text-slate-500" />
            DEWA Activation
          </span>
          <span className="font-medium text-slate-900">
            {dewaActivationNumber || 'Pending Activation'}
          </span>
        </li>
      </ul>

      <button
        type="button"
        disabled={!readyForKeys || Boolean(keyHandoverSignedAt)}
        onClick={onCompleteHandover}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
      >
        <CheckCircle2 className="h-4 w-4" />
        {keyHandoverSignedAt ? 'Handover Signed' : 'Sign & Release Keys'}
      </button>
    </section>
  );
};
