// src/pages/serverStatus/TuiLiveLeadsTable.tsx
import React, { useEffect, useState } from 'react';
import { authFetch } from '../../utils/authFetch';

export interface LiveLeadRow {
  phone: string;
  ownerName: string;
  cluster: string;
  stage: string;
  senderSimPhone: string | null;
  status: 'sent' | 'failed' | 'dnc_suppressed' | 'skipped_history' | 'no_whatsapp';
  timestampIso: string;
  reason: string | null;
  partId: string;
}

interface TuiLiveLeadsTableProps {
  leads: LiveLeadRow[];
}

export function useLiveCampaignLeads(selectedPart: string, autoRefresh: boolean): LiveLeadRow[] {
  const [liveLeads, setLiveLeads] = useState<LiveLeadRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loadLiveLeads = () => {
      authFetch(`/api/campaigns/dh2/live-leads?part=${encodeURIComponent(selectedPart)}&limit=100`)
        .then(r => (r.ok ? r.json() : null))
        .then(json => {
          if (cancelled || !Array.isArray(json?.data?.leads)) return;
          setLiveLeads(json.data.leads);
        })
        .catch(() => {});
    };
    loadLiveLeads();
    const timer = autoRefresh ? window.setInterval(loadLiveLeads, 10000) : null;
    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
    };
  }, [selectedPart, autoRefresh]);

  return liveLeads;
}

export const TuiLiveLeadsTable: React.FC<TuiLiveLeadsTableProps> = React.memo(({ leads }) => {
  if (leads.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950/60 text-[10px] font-mono font-semibold text-slate-500 flex items-center justify-between">
        <span>LEADS CURRENTLY IN WORK ({leads.length})</span>
        <span>SENT · SKIPPED · FAILED</span>
      </div>
      <div className="max-h-56 overflow-y-auto">
        <table className="w-full text-left border-collapse text-[11px] font-mono">
          <thead className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-1.5 px-3">Owner</th>
              <th className="py-1.5 px-3">Mobile</th>
              <th className="py-1.5 px-3">Cluster</th>
              <th className="py-1.5 px-3">SIM</th>
              <th className="py-1.5 px-3">Time</th>
              <th className="py-1.5 px-3">Status</th>
              <th className="py-1.5 px-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {leads.map((lead, idx) => (
              <tr
                key={`${lead.phone}-${lead.timestampIso}-${idx}`}
                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="py-1.5 px-3">{lead.ownerName}</td>
                <td className="py-1.5 px-3 font-semibold">{lead.phone}</td>
                <td className="py-1.5 px-3">{lead.cluster}</td>
                <td className="py-1.5 px-3">{lead.senderSimPhone || '—'}</td>
                <td className="py-1.5 px-3 text-slate-500">
                  {lead.timestampIso ? new Date(lead.timestampIso).toLocaleTimeString() : '—'}
                </td>
                <td className="py-1.5 px-3">
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
                      lead.status === 'sent'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : lead.status === 'failed'
                          ? 'bg-[#E31E24]/15 text-[#E31E24]'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {lead.status.toUpperCase()}
                  </span>
                </td>
                <td className="py-1.5 px-3 text-slate-500 truncate max-w-[200px]">
                  {lead.reason || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});
