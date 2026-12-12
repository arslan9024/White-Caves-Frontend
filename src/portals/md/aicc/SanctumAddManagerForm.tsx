/**
 * SanctumAddManagerForm.tsx — Inline form for adding a Manager to a Department
 * @compliance AEG-042 (<350 lines), AEG-056 (Zero inline styles)
 */
import React, { useState } from 'react';
import { Check, X } from 'lucide-react';

interface SanctumAddManagerFormProps {
  deptCode: string;
  onCreateManager: (
    deptCode: string,
    name: string,
    roleTitle: string,
    capabilities: string
  ) => boolean;
  onCancel: () => void;
}

export const SanctumAddManagerForm: React.FC<SanctumAddManagerFormProps> = ({
  deptCode,
  onCreateManager,
  onCancel,
}) => {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newCap, setNewCap] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) return;
    if (onCreateManager(deptCode, newName, newRole, newCap)) {
      setNewName('');
      setNewRole('');
      setNewCap('');
      onCancel();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-700/80 flex flex-wrap gap-2.5 items-center shadow-lg"
    >
      <input
        value={newName}
        onChange={e => setNewName(e.target.value)}
        placeholder="Female Manager Name (e.g. AI Leila)"
        className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 flex-1 min-w-[160px] focus:outline-none focus:border-[#EF4444]"
        required
      />
      <input
        value={newRole}
        onChange={e => setNewRole(e.target.value)}
        placeholder="Role Title"
        className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 flex-1 min-w-[160px] focus:outline-none focus:border-[#EF4444]"
        required
      />
      <input
        value={newCap}
        onChange={e => setNewCap(e.target.value)}
        placeholder="Capabilities (comma-separated)"
        className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 flex-1 min-w-[160px] focus:outline-none focus:border-[#EF4444]"
      />
      <div className="flex items-center gap-1.5">
        <button
          type="submit"
          className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
        >
          <Check size={13} /> Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border border-slate-700"
        >
          <X size={13} /> Cancel
        </button>
      </div>
    </form>
  );
};
