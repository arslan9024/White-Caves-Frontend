// src/pages/serverStatus/TuiLiveCampaignMonitor.tsx
import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import type { Dh2CampaignPart } from './tuiCampaigns.fp';
import type { Dh2DiagnoseResponse } from './TuiCampaignResultsCard';

interface TuiLiveCampaignMonitorProps {
  parts: Dh2CampaignPart[];
  diagnose: Dh2DiagnoseResponse | null;
  onRefresh: () => Promise<void>;
}

export const TuiLiveCampaignMonitor: React.FC<TuiLiveCampaignMonitorProps> = React.memo(
  ({ parts, diagnose, onRefresh }) => {
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedPart, setSelectedPart] = useState<'ALL' | '1' | '6' | '7'>('ALL');
    const [queuedLeads, setQueuedLeads] = useState<
      Array<{
        phone?: string;
        email?: string;
        ownerName?: string;
        cluster?: string;
        leadType?: string;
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
    const nextQueueContactLabel = diagnose?.withinDubaiQuietHours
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

    const diagParts = [diagnose?.parts?.part1, diagnose?.parts?.part6, diagnose?.parts?.part7]
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .filter(p => selectedPart === 'ALL' || String(p.part) === selectedPart);

    useEffect(() => {
      if (selectedPart !== '7') return;
      let cancelled = false;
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
              status: r.status === 'SUCCESS' || r.status === 'FAILED' ? r.status : 'QUEUED',
              lastError: r.lastError ?? null,
            }))
          );
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, [selectedPart]);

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
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Select campaign part"
              value={selectedPart}
              onChange={e => setSelectedPart(e.target.value as 'ALL' | '1' | '6' | '7')}
              className="px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="ALL">All Parts</option>
              <option value="1">Part 1</option>
              <option value="6">Part 6</option>
              <option value="7">Part 7</option>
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

        {selectedPart === '7' && (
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

        {selectedPart === '7' && queuedLeads.length > 0 && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950/60 text-[10px] font-mono font-semibold text-slate-500 flex items-center justify-between">
              <span>PART 7 QUEUED LEADS ({queuedLeads.length})</span>
              <span>
                {diagnose?.parts?.part7?.status === 'active' ? 'LIVE DISPATCH QUEUE' : 'QUEUE PREVIEW'}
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
                    <th className="py-1.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {queuedLeads.map((lead, idx) => {
                    const leadStatus = lead.status ?? 'QUEUED';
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
                        <td className="py-1.5 px-3">
                          <span
                            title={lead.lastError || undefined}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
                              leadStatus === 'SUCCESS'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : leadStatus === 'FAILED'
                                  ? 'bg-[#E31E24]/15 text-[#E31E24]'
                                  : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {leadStatus === 'SUCCESS' && <CheckCircle2 className="w-3 h-3" />}
                            {leadStatus === 'FAILED' && <XCircle className="w-3 h-3" />}
                            {leadStatus === 'QUEUED' && <Clock className="w-3 h-3" />}
                            {leadStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] font-mono">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Part</th>
                <th className="py-2 pr-3">State</th>
                <th className="py-2 pr-3">Sent</th>
                <th className="py-2 pr-3">Queued</th>
                <th className="py-2 pr-3">Failed</th>
                <th className="py-2 pr-3">Last Sent</th>
                <th className="py-2">Last Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {diagParts.length > 0
                ? diagParts.map(dp => (
                    <tr key={dp.part}>
                      <td className="py-2 pr-3 font-semibold">Part {dp.part}</td>
                      <td className="py-2 pr-3">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] ${
                            dp.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : dp.status === 'paused' || dp.status === 'stalled'
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {dp.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-emerald-600 dark:text-emerald-400">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {dp.sent}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-sky-600 dark:text-sky-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {dp.queued}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-[#E31E24]">
                        <span className="inline-flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          {dp.failed}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-slate-500">
                        {dp.lastSentAt ? new Date(dp.lastSentAt).toLocaleTimeString() : '—'}
                      </td>
                      <td className="py-2 text-slate-500 truncate max-w-[220px]">
                        {dp.lastError || 'None'}
                      </td>
                    </tr>
                  ))
                : parts.map(p => (
                    <tr key={p.id}>
                      <td className="py-2 pr-3 font-semibold">Part {p.partNumber}</td>
                      <td className="py-2 pr-3">{p.status}</td>
                      <td className="py-2 pr-3 text-emerald-600 dark:text-emerald-400">
                        {p.sentCount}
                      </td>
                      <td className="py-2 pr-3 text-sky-600 dark:text-sky-400">
                        {p.queuedCount ?? 0}
                      </td>
                      <td className="py-2 pr-3 text-[#E31E24]">{p.failedCount ?? 0}</td>
                      <td className="py-2 pr-3 text-slate-500">—</td>
                      <td className="py-2 text-slate-500">None</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }
);
