// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetDeleteConfirmModal.tsx
// AEGIS V6.0 | SIM Slot Deletion Confirmation Dialog (< 60 lines, AEG-042)
// ============================================================================

import React from 'react';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';

export interface FleetDeleteConfirmModalProps {
  readonly deleteTargetId: string | null;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const FleetDeleteConfirmModal: React.FC<FleetDeleteConfirmModalProps> = ({
  deleteTargetId,
  onCancel,
  onConfirm,
}) => {
  if (!deleteTargetId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fleet-delete-confirm-title"
    >
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950">
        <h2
          id="fleet-delete-confirm-title"
          className="text-sm font-semibold text-slate-900 dark:text-white"
        >
          Remove SIM Slot?
        </h2>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
          This will permanently remove{' '}
          <span className="font-mono font-semibold">
            {maskPhoneDigitsForDisplay(deleteTargetId)}
          </span>{' '}
          from the fleet.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
          >
            Delete SIM
          </button>
        </div>
      </div>
    </div>
  );
};
