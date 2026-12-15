import React, { useState } from 'react';
import { UserCheck, Shield } from 'lucide-react';
import { updateCaptainProfile } from './captain.api';
import type { CaptainDashboardResponse } from './captain.types';

interface CaptainProfileCardProps {
  captain: CaptainDashboardResponse['captain'];
  onUpdated: (next: CaptainDashboardResponse) => void;
}

export const CaptainProfileCard: React.FC<CaptainProfileCardProps> = ({ captain, onUpdated }) => {
  const [name, setName] = useState(captain.name);
  const [whatsappContact, setWhatsappContact] = useState(captain.whatsappContact);
  const [bio, setBio] = useState(captain.bio);
  const [clustersText, setClustersText] = useState(captain.activeClusters.join(', '));
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const activeClusters = clustersText
        .split(',')
        .map(c => c.trim())
        .filter(Boolean);
      const updated = await updateCaptainProfile({
        name,
        whatsappContact,
        bio,
        activeClusters,
      });
      onUpdated(updated);
      setSavedMsg('Profile saved');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <UserCheck className="h-5 w-5 text-red-500" />
        <h2 className="text-lg font-semibold text-slate-900">Captain Profile &amp; Escalation</h2>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {captain.dualRoleTitles.map(title => (
          <span
            key={title}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
          >
            {title}
          </span>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-2">
        <div className="flex items-center gap-1.5">
          <Shield className="h-4 w-4 text-red-500" />
          <span>
            Leasing Escalation: <strong>{captain.escalationSupervisors.leasing.name}</strong> (
            {captain.escalationSupervisors.leasing.code})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Shield className="h-4 w-4 text-slate-700" />
          <span>
            Sales Escalation: <strong>{captain.escalationSupervisors.sales.name}</strong> (
            {captain.escalationSupervisors.sales.code})
          </span>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Display Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={whatsappContact}
            onChange={e => setWhatsappContact(e.target.value)}
            placeholder="WhatsApp Contact"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <input
          type="text"
          value={clustersText}
          onChange={e => setClustersText(e.target.value)}
          placeholder="Active Clusters (comma-separated)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
        <textarea
          value={bio}
          onChange={e => setBio(e.target.value)}
          rows={2}
          placeholder="Captain Bio"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
          {savedMsg && <span className="text-xs font-medium text-emerald-600">{savedMsg}</span>}
        </div>
      </form>
    </section>
  );
};
