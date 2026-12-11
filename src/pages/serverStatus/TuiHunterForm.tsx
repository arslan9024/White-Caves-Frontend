// src/pages/serverStatus/TuiHunterForm.tsx
import React from 'react';
import { Check, X } from 'lucide-react';

interface TuiHunterFormProps {
  editingId: string | null;
  formLabel: string;
  formPhone: string;
  formRole: string;
  onLabelChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onRoleChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export const TuiHunterForm: React.FC<TuiHunterFormProps> = React.memo(
  ({
    editingId,
    formLabel,
    formPhone,
    formRole,
    onLabelChange,
    onPhoneChange,
    onRoleChange,
    onSubmit,
    onCancel,
  }) => (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
    >
      <input
        type="text"
        placeholder="Hunter Label (e.g. Hunter SIM 10)"
        value={formLabel}
        onChange={e => onLabelChange(e.target.value)}
        className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
        required
      />
      <input
        type="text"
        placeholder="Phone (+9715...)"
        value={formPhone}
        onChange={e => onPhoneChange(e.target.value)}
        className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
        required
      />
      <input
        type="text"
        placeholder="Role (e.g. DH2 Outreach)"
        value={formRole}
        onChange={e => onRoleChange(e.target.value)}
        className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
      />
      <div className="flex items-center gap-1.5">
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 text-white text-xs font-mono hover:bg-emerald-700"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{editingId ? 'Update' : 'Save'}</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-mono"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  )
);
