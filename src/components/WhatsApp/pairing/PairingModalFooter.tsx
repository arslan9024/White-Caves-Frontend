// ============================================================================
// FILE: src/components/whatsapp/pairing/PairingModalFooter.tsx
// AEGIS V6.0 | Lifecycle-Aware Dynamic Modal Footer (< 350 lines)
// ============================================================================

import React from 'react';
import { Check, Trash2, XCircle, X } from 'lucide-react';
import type { ModalFooterAction } from '../../../utils/pairingModalResolver.fp';

export interface PairingModalFooterProps {
  readonly actions: readonly ModalFooterAction[];
  readonly isBusy: boolean;
  readonly onCancelAbort: () => void;
  readonly onConfirmSync: () => void;
  readonly onRejectUnlink: () => void;
  readonly onClose: () => void;
}

export const PairingModalFooter: React.FC<PairingModalFooterProps> = ({
  actions,
  isBusy,
  onCancelAbort,
  onConfirmSync,
  onRejectUnlink,
  onClose,
}) => {
  return (
    <div className="flex flex-nowrap items-center justify-end gap-2 whitespace-nowrap">
      {actions.includes('CANCEL_ABORT') && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onCancelAbort}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2 text-xs font-semibold text-red-700 transition-all hover:bg-red-100 active:scale-[0.99] disabled:opacity-50 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
        >
          <XCircle className="h-3.5 w-3.5" /> Cancel & Abort
        </button>
      )}

      {actions.includes('REJECT_UNLINK') && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onRejectUnlink}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 shadow-xs transition-all hover:bg-red-50 active:scale-[0.99] disabled:opacity-50 dark:border-red-800 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <Trash2 className="h-3.5 w-3.5" /> Reject / Wrong Account
        </button>
      )}

      {actions.includes('CONFIRM_SYNC') && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onConfirmSync}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" /> Confirm & Sync Row
        </button>
      )}

      {actions.includes('CLOSE') && (
        <button
          type="button"
          disabled={isBusy}
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <X className="h-3.5 w-3.5" /> Close
        </button>
      )}
    </div>
  );
};
