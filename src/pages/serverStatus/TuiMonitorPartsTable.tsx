// src/pages/serverStatus/TuiMonitorPartsTable.tsx
import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { Dh2CampaignPart } from './tuiCampaigns.fp';
import type { Dh2DiagnoseResponse } from './TuiCampaignResultsCard';

interface TuiMonitorPartsTableProps {
  diagParts: Dh2DiagnoseResponse['parts'][keyof Dh2DiagnoseResponse['parts']][];
  parts: Dh2CampaignPart[];
}

export const TuiMonitorPartsTable: React.FC<TuiMonitorPartsTableProps> = React.memo(
  ({ diagParts, parts }) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-[11px] font-mono">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <th className="py-2 pr-3">Part</th>
            <th className="py-2 pr-3">State</th>
            <th className="py-2 pr-3">Sent</th>
            <th className="py-2 pr-3">Queued</th>
            <th className="py-2 pr-3">Skipped</th>
            <th className="py-2 pr-3">Failed</th>
            <th className="py-2 pr-3">SIM</th>
            <th className="py-2 pr-3">Next ETA</th>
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
                  <td
                    className="py-2 pr-3 text-amber-600 dark:text-amber-400"
                    title={`History: ${dp.skippedHistory ?? 0} · No WA: ${dp.noWhatsapp ?? 0} · DNC: ${dp.dncSuppressed ?? 0}`}
                  >
                    {(dp.skippedHistory ?? 0) + (dp.noWhatsapp ?? 0) + (dp.dncSuppressed ?? 0)}
                  </td>
                  <td className="py-2 pr-3 text-[#E31E24]">
                    <span className="inline-flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      {dp.failed}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-slate-500">{dp.senderSimPhone || '—'}</td>
                  <td className="py-2 pr-3 text-slate-500">{dp.nextSendEta || '—'}</td>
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
                  <td className="py-2 pr-3 text-sky-600 dark:text-sky-400">{p.queuedCount ?? 0}</td>
                  <td className="py-2 pr-3 text-amber-600 dark:text-amber-400">0</td>
                  <td className="py-2 pr-3 text-[#E31E24]">{p.failedCount ?? 0}</td>
                  <td className="py-2 pr-3 text-slate-500">—</td>
                  <td className="py-2 pr-3 text-slate-500">{p.nextSendEta || '—'}</td>
                  <td className="py-2 pr-3 text-slate-500">—</td>
                  <td className="py-2 text-slate-500">None</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  )
);
