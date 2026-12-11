// src/pages/serverStatus/TuiLiveCampaignMonitor.tsx
import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import type { Dh2CampaignPart } from './tuiCampaigns.fp';
import type { Dh2DiagnoseResponse } from './TuiCampaignResultsCard';
import { TuiMonitorPartsTable } from './TuiMonitorPartsTable';
import { TuiLiveLeadsTable, useLiveCampaignLeads } from './TuiLiveLeadsTable';
import { TuiDispatchInspectorModal, type InspectedLead } from './TuiDispatchInspectorModal';

interface TuiLiveCampaignMonitorProps {
  parts: Dh2CampaignPart[];
  diagnose: Dh2DiagnoseResponse | null;
  onRefresh: () => Promise<void>;
  overrideQuietHours?: boolean;
}

export const TuiLiveCampaignMonitor: React.FC<TuiLiveCampaignMonitorProps> = React.memo(
  ({ parts, diagnose, onRefresh, overrideQuietHours = true }) => {
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedArea, setSelectedArea] = useState<string>('ALL');
    const [selectedPart, setSelectedPart] = useState<string>('ALL');
    const [inspectedLead, setInspectedLead] = useState<InspectedLead | null>(null);
    const liveLeads = useLiveCampaignLeads(selectedPart, autoRefresh);
    const [queuedLeads, setQueuedLeads] = useState<
      Array<{
        phone?: string;
        email?: string;
        ownerName?: string;
        cluster?: string;
        leadType?: string;
        senderSimPhone?: string | null;
        scheduledAt?: string | null;
        nextSendEta?: string | null;
        sentAt?: string | null;
        status?: 'QUEUED' | 'SUCCESS' | 'FAILED';
        lastError?: string | null;
      }>
    >([]);
    const nextLead =
      queuedLeads.find(l => (l.status ?? 'QUEUED') === 'QUEUED') ?? queuedLeads[0] ?? null;
    const activeEtaPart =
      selectedPart === 'ALL'
        ? parts.find(p => Boolean(p.nextSendEta))
        : parts.find(p => String(p.partNumber) === selectedPart);
    const nextQueueContactLabel =
      !overrideQuietHours && diagnose?.withinDubaiQuietHours
        ? 'Paused until 09:00 Dubai time'
        : activeEtaPart?.nextSendEta
          ? activeEtaPart.nextSendEta
          : 'Ready now (active Dubai hours)';

    useEffect(() => {
      if (!autoRefresh) return;
      const timer = window.setInterval(() => {
        void onRefresh();
      }, 10000);
      return () => window.clearInterval(timer);
    }, [autoRefresh, onRefresh]);

    const handleManualRefresh = async () => {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    };

    const diagParts = Object.values(diagnose?.parts ?? {})
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .filter(p => selectedPart === 'ALL' || String(p.part) === selectedPart);

    useEffect(() => {
      if (selectedPart !== '7' && selectedPart !== '8') return;
      let cancelled = false;
      const loadLeads = () => {
        fetch('/api/campaigns/dh2/part7/leads?limit=500&offset=0')
          .then(r => (r.ok ? r.json() : null))
          .then(json => {
            if (cancelled || !Array.isArray(json?.data?.leads)) return;
            setQueuedLeads(
              json.data.leads.map((r: any) => ({
                phone: r.phone,
                email: r.email,
                ownerName: r.ownerName,
                cluster: r.cluster,
                leadType: r.leadType,
                senderSimPhone: r.senderSimPhone ?? null,
                scheduledAt: r.scheduledAt ?? null,
                nextSendEta: r.nextSendEta ?? null,
                sentAt: r.sentAt ?? null,
                status: r.status === 'SUCCESS' || r.status === 'FAILED' ? r.status : 'QUEUED',
                lastError: r.lastError ?? null,
              }))
            );
          })
          .catch(() => {});
      };
      loadLeads();
      const timer = autoRefresh ? window.setInterval(loadLeads, 10000) : null;
      return () => {
        cancelled = true;
        if (timer) window.clearInterval(timer);
      };
    }, [selectedPart, autoRefresh]);

    return (
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span>LIVE CAMPAIGN MONITOR</span>
            {autoRefresh && (
              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                LIVE · 10s
              </span>
            )}
            {diagnose && (
              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400">
                {diagnose.connectedSimsCount}/{diagnose.totalSimsCount} SIMs
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select campaign area"
              value={selectedArea}
              onChange={e => setSelectedArea(e.target.value)}
              className="px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="ALL">All Areas</option>
              <option value="DAMAC Hills 2">DAMAC Hills 2</option>
              <option value="Dubai Marina">Dubai Marina</option>
              <option value="JVC">JVC</option>
              <option value="Downtown Dubai">Downtown Dubai</option>
              <option value="Business Bay">Business Bay</option>
              <option value="Palm Jumeirah">Palm Jumeirah</option>
            </select>
            <select
              aria-label="Select campaign part"
              value={selectedPart}
              onChange={e => setSelectedPart(e.target.value)}
              className="px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="ALL">All Parts (1–12)</option>
              <option value="1">Part 1 — Sheets Sync</option>
              <option value="2">Part 2 — Dedup &amp; Hygiene</option>
              <option value="3">Part 3 — Compliance Masking</option>
              <option value="4">Part 4 — Segmentation</option>
              <option value="5">Part 5 — Ice-Breaker</option>
              <option value="6">Part 6 — Follow-Up Nurture</option>
              <option value="7">Part 7 — Imran Master Sync</option>
              <option value="8">Part 8 — Outbound Greeting</option>
              <option value="9">Part 9 — Availability (Rent/Sale)</option>
              <option value="10">Part 10 — Asking Price / Budget</option>
              <option value="11">Part 11 — Cold Recycling</option>
              <option value="12">Part 12 — Attribution &amp; ROI</option>
            </select>
            <button
              type="button"
              onClick={() => setAutoRefresh(v => !v)}
              className={`px-2 py-1 rounded text-[10px] font-mono border ${
                autoRefresh
                  ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {autoRefresh ? 'Auto-Refresh: ON' : 'Auto-Refresh: OFF'}
            </button>
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void handleManualRefresh()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 hover:border-sky-500 disabled:opacity-45"
            >
              <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Poll Now</span>
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 text-[11px] font-mono flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-500">Next Queue Contact:</span>
          <span className="text-slate-800 dark:text-slate-200 font-semibold">
            {nextQueueContactLabel}
          </span>
        </div>

        {(selectedPart === '7' || selectedPart === '8') && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 text-[11px] font-mono space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Next Lead to Contact:</span>
              {nextLead ? (
                <span className="text-slate-800 dark:text-slate-200">
                  {nextLead.ownerName || 'Property Owner'} · Mobile:{' '}
                  <strong>{nextLead.phone || '—'}</strong> · Email:{' '}
                  <strong>{nextLead.email || '—'}</strong> ({nextLead.cluster || 'DAMAC Hills 2'})
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400">
                  Ready for Dubai office hours (115 mobile · 39 email targets queued)
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
              <span>
                When:{' '}
                <strong className="text-slate-700 dark:text-slate-300">
                  {nextQueueContactLabel}
                </strong>
              </span>
              <span>
                Message Preview:{' '}
                <em className="text-slate-700 dark:text-slate-300">
                  &ldquo;Hi, hope you&apos;re doing well. Is your property in{' '}
                  {nextLead?.cluster || 'DAMAC Hills 2'} currently available for rent or
                  sale?&rdquo;
                </em>
              </span>
            </div>
          </div>
        )}

        {(selectedPart === '7' || selectedPart === '8') && queuedLeads.length > 0 && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950/60 text-[10px] font-mono font-semibold text-slate-500 flex items-center justify-between">
              <span>PART 7 QUEUED LEADS ({queuedLeads.length})</span>
              <span>
                {diagnose?.parts?.part7?.status === 'active'
                  ? 'LIVE DISPATCH QUEUE'
                  : 'QUEUE PREVIEW'}
              </span>
            </div>
            <div className="max-h-56 overflow-y-auto">
              <table className="w-full text-left border-collapse text-[11px] font-mono">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-1.5 px-3">#</th>
                    <th className="py-1.5 px-3">Owner</th>
                    <th className="py-1.5 px-3">Mobile</th>
                    <th className="py-1.5 px-3">Email</th>
                    <th className="py-1.5 px-3">Cluster</th>
                    <th className="py-1.5 px-3">Type</th>
                    <th className="py-1.5 px-3">Sender SIM</th>
                    <th className="py-1.5 px-3">Scheduled / Sent</th>
                    <th className="py-1.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {queuedLeads.map((lead, idx) => {
                    const firstQueuedIdx = queuedLeads.findIndex(
                      l => (l.status ?? 'QUEUED') === 'QUEUED'
                    );
                    const isPart8Active = diagnose?.parts?.part8?.status === 'active';
                    const rawStatus = lead.status ?? 'QUEUED';
                    const displayStatus =
                      selectedPart === '7'
                        ? 'SAVED TO DB · ICE COLD'
                        : rawStatus === 'QUEUED' && isPart8Active && idx === firstQueuedIdx
                          ? 'IN PROCESS'
                          : rawStatus;
                    return (
                      <tr
                        key={`${lead.phone || lead.email || idx}`}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-1.5 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-1.5 px-3">{lead.ownerName || 'Property Owner'}</td>
                        <td className="py-1.5 px-3 font-semibold">{lead.phone || '—'}</td>
                        <td className="py-1.5 px-3">{lead.email || '—'}</td>
                        <td className="py-1.5 px-3">{lead.cluster || 'DAMAC Hills 2'}</td>
                        <td className="py-1.5 px-3">{lead.leadType || 'LANDLORD'}</td>
                        <td className="py-1.5 px-3">{lead.senderSimPhone || '—'}</td>
                        <td className="py-1.5 px-3">
                          {lead.sentAt
                            ? new Date(lead.sentAt).toLocaleTimeString()
                            : lead.scheduledAt
                              ? new Date(lead.scheduledAt).toLocaleTimeString()
                              : '—'}
                        </td>
                        <td className="py-1.5 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              setInspectedLead({
                                ownerName: lead.ownerName,
                                phone: lead.phone,
                                email: lead.email,
                                cluster: lead.cluster,
                                leadType: lead.leadType,
                                senderSimPhone: lead.senderSimPhone,
                                scheduledAt: lead.scheduledAt,
                                sentAt: lead.sentAt,
                                status: displayStatus,
                                lastError:
                                  lead.lastError ||
                                  (displayStatus === 'IN PROCESS'
                                    ? (diagnose?.parts?.part7?.lastError ?? null)
                                    : null),
                              })
                            }
                            title={lead.lastError || 'Click to inspect dispatch status'}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] cursor-pointer hover:opacity-85 ${
                              displayStatus === 'SUCCESS'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : displayStatus === 'FAILED'
                                  ? 'bg-[#E31E24]/15 text-[#E31E24]'
                                  : displayStatus === 'IN PROCESS'
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                    : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {displayStatus === 'SUCCESS' && <CheckCircle2 className="w-3 h-3" />}
                            {displayStatus === 'FAILED' && <XCircle className="w-3 h-3" />}
                            {displayStatus === 'IN PROCESS' && (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            )}
                            {displayStatus === 'QUEUED' && <Clock className="w-3 h-3" />}
                            {displayStatus}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <TuiLiveLeadsTable leads={liveLeads} />

        <TuiMonitorPartsTable diagParts={diagParts} parts={parts} />
        <TuiDispatchInspectorModal
          lead={inspectedLead}
          nextQueueContactLabel={nextQueueContactLabel}
          onClose={() => setInspectedLead(null)}
        />
      </section>
    );
  }
);
