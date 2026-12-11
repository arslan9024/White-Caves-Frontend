// src/pages/serverStatus/TuiCampaignResultsCard.tsx
import React, { useState } from 'react';
import { Activity } from 'lucide-react';

export interface Dh2PartDiagnosticDto {
  part: '1' | '2' | '6' | '7' | '8' | '9' | '10';
  campaignId: string;
  partId: string;
  status: 'active' | 'paused' | 'stalled' | 'idle';
  queued: number;
  sent: number;
  failed: number;
  skippedHistory?: number;
  noWhatsapp?: number;
  dncSuppressed?: number;
  skippedInvalidJid: number;
  lastSentAt: string | null;
  nextSendEta: string | null;
  senderSimPhone?: string | null;
  lastError: string | null;
}

export interface Dh2DiagnoseResponse {
  todayGst: string;
  withinDubaiQuietHours: boolean;
  globalOutreachPaused: boolean;
  connectedSimsCount: number;
  totalSimsCount: number;
  parts: Record<string, Dh2PartDiagnosticDto>;
}

interface TuiCampaignResultsCardProps {
  diagnose: Dh2DiagnoseResponse | null;
}

export const TuiCampaignResultsCard: React.FC<TuiCampaignResultsCardProps> = React.memo(
  ({ diagnose }) => {
    const [selectedPart, setSelectedPart] = useState<'ALL' | 'part1' | 'part6' | 'part7' | 'part8'>(
      'ALL'
    );
    const visibleKeys =
      selectedPart === 'ALL'
        ? (['part1', 'part6', 'part7', 'part8'] as const)
        : ([selectedPart] as const);

    return (
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span>CAMPAIGN RESULTS</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Select campaign results part"
              value={selectedPart}
              onChange={e =>
                setSelectedPart(e.target.value as 'ALL' | 'part1' | 'part6' | 'part7' | 'part8')
              }
              className="px-2 py-1 rounded text-[10px] font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="ALL">All Parts</option>
              <option value="part1">Part 1 — Discovery</option>
              <option value="part6">Part 6 — Follow-Up</option>
              <option value="part7">Part 7 — Lead Gen (Imran)</option>
              <option value="part8">Part 8 — Outreach Dispatch</option>
            </select>
            <span className="text-[11px] font-mono text-slate-500">
              {diagnose?.todayGst ? `GST ${diagnose.todayGst}` : 'Live Telemetry'}
            </span>
          </div>
        </div>
        <div className={`grid grid-cols-1 ${selectedPart === 'ALL' ? 'sm:grid-cols-3' : ''} gap-2`}>
          {visibleKeys.map(key => {
            const d = diagnose?.parts?.[key];
            const label =
              key === 'part1'
                ? 'Part 1 — Discovery'
                : key === 'part6'
                  ? 'Part 6 — Follow-Up'
                  : key === 'part7'
                    ? 'Part 7 — Lead Gen (Imran)'
                    : 'Part 8 — Outreach Dispatch';
            return (
              <div
                key={key}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-mono font-semibold">
                  <span>{label}</span>
                  <span className="text-[10px] uppercase text-slate-500">
                    {d?.status ?? 'idle'}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                  Sent: {d?.sent ?? 0} · Queued: {d?.queued ?? 0} · Failed: {d?.failed ?? 0}
                </div>
                <div className="text-[10px] font-mono text-slate-500 space-y-0.5">
                  <div>Sender SIM: {d?.senderSimPhone || '—'}</div>
                  <div>
                    Last Sent: {d?.lastSentAt ? new Date(d.lastSentAt).toLocaleTimeString() : '—'} ·
                    Next ETA: {d?.nextSendEta ? new Date(d.nextSendEta).toLocaleTimeString() : '—'}
                  </div>
                </div>
                {d?.lastError && (
                  <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400 truncate">
                    {d.lastError}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }
);
