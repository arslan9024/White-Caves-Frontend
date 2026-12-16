/**
 * LindaDryRunPreviewPanel.tsx — Displays POST /api/campaigns/dry-run verdict,
 * GST curfew, SIM probation, remaining quota, failover routing, and AEG-043-P masked output.
 * AEG-042 (<350 lines) | AEG-043-P | AEG-056 (Zero inline styles)
 */

import React, { FC } from 'react';
import { ShieldAlert, ShieldCheck, FlaskConical } from 'lucide-react';
import {
  type DryRunEvaluationResult,
  type DryRunPoolSim,
  maskAeg043pPayload,
} from './lindaCampaignDryRun.fp';

interface Props {
  readonly result: DryRunEvaluationResult;
  readonly activeSim: DryRunPoolSim | null;
  readonly previewText: string;
}

export const LindaDryRunPreviewPanel: FC<Props> = ({ result, activeSim, previewText }) => {
  const maskedOutput = maskAeg043pPayload(previewText);
  return (
    <div
      data-testid="dry-run-preview-panel"
      className={`mt-3 rounded-lg border px-3.5 py-3 text-xs ${
        result.ok
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
          : 'border-red-500/40 bg-red-500/10 text-red-200'
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wide">
          {result.ok ? (
            <ShieldCheck size={14} className="text-emerald-400" />
          ) : (
            <ShieldAlert size={14} className="text-red-400" />
          )}
          {result.ok ? 'DRY-RUN PASS' : 'DRY-RUN BLOCKED'}
        </span>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <span
            data-testid="dry-run-curfew-badge"
            className={`rounded px-1.5 py-0.5 ${
              result.curfewActive
                ? 'bg-red-600/30 text-red-200'
                : 'bg-emerald-600/20 text-emerald-300'
            }`}
          >
            {result.curfewActive
              ? `GST Curfew Active (${result.curfewWindowGst})`
              : `GST Window OK (${result.curfewWindowGst})`}
          </span>
          <span
            data-testid="dry-run-pacing-badge"
            className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200"
          >
            {result.pacingMode}
          </span>
          <span
            data-testid="dry-run-quota-badge"
            className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200"
          >
            Quota: {result.remainingQuota}
          </span>
          <span
            data-testid="dry-run-sim-badge"
            className="rounded bg-sky-900/60 px-1.5 py-0.5 text-sky-200"
          >
            <FlaskConical size={10} className="mr-1 inline" />
            {activeSim ? `SIM ${activeSim.maskedPhone}` : 'No Eligible SIM'}
          </span>
        </div>
      </div>

      {result.violations.length > 0 && (
        <div data-testid="dry-run-violations" className="mb-2 flex flex-wrap gap-1.5">
          {result.violations.map(v => (
            <span
              key={v}
              className="rounded border border-red-500/40 bg-red-950/60 px-1.5 py-0.5 font-mono text-[10px] text-red-300"
            >
              {v}
            </span>
          ))}
        </div>
      )}

      <div className="rounded bg-black/40 p-2 font-mono text-[11px] text-slate-300">
        <span className="mr-1.5 font-bold text-slate-400">AEG-043-P Masked Output:</span>
        <span data-testid="dry-run-masked-output">{maskedOutput}</span>
      </div>
    </div>
  );
};
