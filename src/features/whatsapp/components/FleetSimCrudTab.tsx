// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetSimCrudTab.tsx
// AEGIS V6.0 | Dynamic Add / Role Update / Delete SIM Management Tab
// ============================================================================

import React, { useState } from 'react';
import { authFetch } from '../../../utils/authFetch';
import type { CreateFleetSimInput, FleetSim, FleetSimRole } from '../types/fleet.types';

const ROLES: readonly FleetSimRole[] = ['MASTER', 'CAPTAIN', 'HUNTER', 'AGENT'];

interface FleetSimCrudTabProps {
  readonly sims: readonly FleetSim[];
  readonly onSimUpserted: (sim: FleetSim) => void;
  readonly onSimDeleted: (simId: string) => void;
}

export const FleetSimCrudTab: React.FC<FleetSimCrudTabProps> = ({
  sims,
  onSimUpserted,
  onSimDeleted,
}) => {
  const [form, setForm] = useState<CreateFleetSimInput>({
    simId: '',
    phoneNumber: '',
    role: 'AGENT',
    label: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const nextSimId = `sim-${String(sims.length + 1).padStart(2, '0')}-${form.role.toLowerCase()}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const payload: CreateFleetSimInput = {
        ...form,
        simId: form.simId.trim() || nextSimId,
      };
      const res = await authFetch('/api/whatsapp/fleet/sims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to register SIM');

      const createdSim: FleetSim | undefined = data?.sim ?? data?.data;
      if (!createdSim?.simId) throw new Error('Invalid server response: missing SIM payload');

      onSimUpserted(createdSim);
      setForm({ simId: '', phoneNumber: '', role: 'AGENT', label: '' });
      setFeedback(`Registered ${createdSim.simId} into Fleet Map.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Error adding SIM');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (simId: string, role: FleetSimRole) => {
    const res = await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      const data = await res.json();
      const updatedSim: FleetSim | undefined = data?.sim ?? data?.data;
      if (updatedSim?.simId) onSimUpserted(updatedSim);
    }
  };

  const handleDelete = async (simId: string) => {
    const res = await authFetch(`/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}`, {
      method: 'DELETE',
    });
    if (res.ok) onSimDeleted(simId);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={e => void handleSubmit(e)}
        className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-5 dark:border-slate-800 dark:bg-slate-950"
      >
        <input
          readOnly
          aria-label="Auto-generated SIM ID"
          placeholder="SIM ID (auto-generated)"
          value={nextSimId}
          className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400"
        />
        <input
          required
          placeholder="E.164 Phone (+97150...)"
          value={form.phoneNumber}
          onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          value={form.role}
          onChange={e => setForm({ ...form, role: e.target.value as FleetSimRole })}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
        >
          {ROLES.map(r => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <input
          placeholder="Display Label (e.g. Linda Master)"
          value={form.label}
          onChange={e => setForm({ ...form, label: e.target.value })}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {submitting ? 'Adding...' : '+ Add Number to Fleet'}
        </button>
      </form>

      {feedback && <p className="text-xs text-emerald-600 dark:text-emerald-400">{feedback}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-2.5">SIM ID</th>
              <th className="px-4 py-2.5">Masked Number</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {sims.map(s => (
              <tr key={s.simId}>
                <td className="px-4 py-2.5 font-mono">{s.simId}</td>
                <td className="px-4 py-2.5 font-mono">{s.maskedPhone}</td>
                <td className="px-4 py-2.5">
                  <select
                    value={s.role}
                    onChange={e => void handleRoleChange(s.simId, e.target.value as FleetSimRole)}
                    className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    {ROLES.map(r => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2.5">{s.status}</td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => void handleDelete(s.simId)}
                    className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    Retire & Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
