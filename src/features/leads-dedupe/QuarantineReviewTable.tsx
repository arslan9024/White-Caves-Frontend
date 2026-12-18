/**
 * QuarantineReviewTable.tsx — Renders phone_quarantined leads with masked
 * diagnostics, reason badges, optional override phone input, and Recover/Archive actions.
 * AEG-042 (< 350 lines) | AEG-043-P (Masked phones) | Zero inline styles
 */

import React, { useState } from 'react';
import { Archive, CheckCircle2, Loader2, PhoneCall, RotateCcw } from 'lucide-react';
import { getQuarantineReasonMeta } from './leadDedupe.fp';
import type { QuarantineAction, QuarantineQueueItemDto } from './leadDedupe.types';

export interface QuarantineReviewTableProps {
  readonly items: readonly QuarantineQueueItemDto[];
  readonly inFlightIds: ReadonlySet<string>;
  readonly onResolve: (leadId: string, action: QuarantineAction, overridePhone?: string) => void;
}

export const QuarantineReviewTable: React.FC<QuarantineReviewTableProps> = ({
  items,
  inFlightIds,
  onResolve,
}) => {
  const [phoneOverrides, setPhoneOverrides] = useState<Record<string, string>>({});

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
        <h3 className="text-base font-semibold text-slate-900">Quarantine Queue Clear</h3>
        <p className="mt-1 text-sm text-slate-500">
          No quarantined phone records remain on this page.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Lead</th>
              <th className="px-4 py-3">Masked Phone</th>
              <th className="px-4 py-3">Diagnostic Reason</th>
              <th className="px-4 py-3">Normalized Override (Optional)</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map(item => {
              const meta = getQuarantineReasonMeta(item.classification);
              const isBusy = inFlightIds.has(item.lead.id);
              const overrideValue = phoneOverrides[item.lead.id] ?? '';

              return (
                <tr key={item.lead.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-900">{item.lead.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {item.lead.status} · {item.lead.source} · Deals: {item.lead.dealHistoryCount}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    <div>{item.lead.maskedPhone}</div>
                    {item.suggestedE164Masked && (
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-700">
                        <PhoneCall className="h-3 w-3" />
                        Suggested: {item.suggestedE164Masked}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    {item.salvageReason && (
                      <p className="mt-1 max-w-xs text-[11px] text-slate-500">
                        {item.salvageReason}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    {meta.recoverable ? (
                      <input
                        type="text"
                        value={overrideValue}
                        disabled={isBusy}
                        placeholder="+9715XXXXXXXX (optional)"
                        aria-label={`Normalized phone override for ${item.lead.name}`}
                        onChange={e =>
                          setPhoneOverrides(prev => ({
                            ...prev,
                            [item.lead.id]: e.target.value,
                          }))
                        }
                        className="w-48 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:outline-none disabled:bg-slate-100"
                      />
                    ) : (
                      <span className="text-[11px] text-slate-400">Non-mobile / archive only</span>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy || (!meta.recoverable && !overrideValue.trim())}
                        onClick={() =>
                          onResolve(item.lead.id, 'RECOVER', overrideValue || undefined)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                        Recover
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onResolve(item.lead.id, 'ARCHIVE')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        Archive
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
