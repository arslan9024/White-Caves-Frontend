// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetSimCrudModal.tsx
// AEGIS V6.0 | Unified Create / Edit SIM Modal (< 160 lines, AEG-042)
import { WHATSAPP_FLEET_API_ROUTES } from '../whatsappFleetApi.constants';
import { maskPhoneDigitsForDisplay } from '../../../../shared/domain/whatsappPhoneDigits.fp';
// ============================================================================

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { authFetch } from '../../../utils/authFetch';
import type { CreateFleetSimInput, FleetSim, FleetSimRole } from '../types/fleet.types';

const ROLES: readonly FleetSimRole[] = ['MASTER', 'CAPTAIN', 'HUNTER', 'AGENT'];

export interface FleetSimCrudModalProps {
  readonly isOpen: boolean;
  readonly mode: 'create' | 'edit';
  readonly initialSim?: FleetSim | null;
  readonly onClose: () => void;
  readonly onSimUpserted: (sim: FleetSim) => void;
}

export const FleetSimCrudModal: React.FC<FleetSimCrudModalProps> = ({
  isOpen,
  mode,
  initialSim,
  onClose,
  onSimUpserted,
}) => {
  const [form, setForm] = useState<CreateFleetSimInput>({
    phoneDigits: '',
    phoneNumber: '',
    role: 'AGENT',
    label: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (mode === 'edit' && initialSim) {
      setForm({
        phoneDigits: initialSim.phoneDigits,
        phoneNumber: initialSim.phoneNumber ?? '',
        role: initialSim.role,
        label: initialSim.label ?? '',
      });
    } else {
      setForm({ phoneDigits: '', phoneNumber: '', role: 'AGENT', label: '' });
    }
  }, [isOpen, mode, initialSim]);

  if (!isOpen) return null;

  const derivedPhoneDigits =
    mode === 'edit' && initialSim ? initialSim.phoneDigits : form.phoneNumber.replace(/\D/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const isEdit = mode === 'edit' && initialSim;
      const url = isEdit
        ? WHATSAPP_FLEET_API_ROUTES.updateSim(initialSim.phoneDigits)
        : WHATSAPP_FLEET_API_ROUTES.SIMS;
      const method = isEdit ? 'PATCH' : 'POST';
      const body = isEdit
        ? { phoneNumber: form.phoneNumber.trim(), role: form.role, label: form.label.trim() }
        : { ...form, phoneDigits: derivedPhoneDigits };

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save SIM');

      const savedSim: FleetSim | undefined = data?.sim ?? data?.data;
      if (!savedSim?.phoneDigits) throw new Error('Invalid server response: missing SIM payload');

      onSimUpserted(savedSim);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving SIM');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fleet-sim-crud-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="fleet-sim-crud-modal-title"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            {mode === 'edit' && initialSim
              ? `Edit SIM · ${initialSim.maskedPhone || maskPhoneDigitsForDisplay(initialSim.phoneDigits)}`
              : 'Add New SIM Slot'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={e => void handleSubmit(e)} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Canonical Phone Key
            </label>
            <input
              readOnly
              value={derivedPhoneDigits}
              placeholder="Derived from E.164 phone number"
              className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              E.164 Phone Number
            </label>
            <input
              required
              placeholder="+97150..."
              value={form.phoneNumber}
              onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Fleet Role
            </label>
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value as FleetSimRole })}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              {ROLES.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Display Label
            </label>
            <input
              placeholder="e.g. Linda Master"
              value={form.label}
              onChange={e => setForm({ ...form, label: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Register SIM'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
