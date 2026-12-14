// src/components/inventory/MaryPortalApprovalQueue.tsx (< 200 lines | AEG-042 & AEG-056)
import React from 'react';
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';

export interface MaryQueueItem {
  readonly propertyId: string;
  readonly clusterName: string;
  readonly bedrooms: number;
  readonly layoutType: string;
  readonly askingPriceAed: number;
  readonly reviewStatus: 'PENDING_MARY_REVIEW' | 'PORTAL_APPROVED' | 'INTERNAL_ONLY';
  readonly trakheesiPermitNo?: string;
}

export interface MaryPortalApprovalQueueProps {
  readonly items: readonly MaryQueueItem[];
  readonly onToggleApproval: (propertyId: string, approveForPortal: boolean) => void;
}

export const MaryPortalApprovalQueue: React.FC<MaryPortalApprovalQueueProps> = ({
  items,
  onToggleApproval,
}) => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Mary&apos;s Floor 7 Inventory Queue (DAMAC Hills 2)
          </h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {items.length} units
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          No pending DAMAC Hills 2 landlord units in Floor 7 review queue.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map(item => {
            const isApproved = item.reviewStatus === 'PORTAL_APPROVED';
            const hasTrakheesi = Boolean(item.trakheesiPermitNo?.trim());
            return (
              <div
                key={item.propertyId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 p-2.5 text-xs dark:border-slate-700"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {item.clusterName} · {item.bedrooms}BR {item.layoutType}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    AED {item.askingPriceAed.toLocaleString('en-AE')} · Trakheesi:{' '}
                    {hasTrakheesi ? item.trakheesiPermitNo : 'Missing'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!hasTrakheesi}
                    onClick={() => onToggleApproval(item.propertyId, true)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve for Public Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleApproval(item.propertyId, false)}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-medium ${
                      !isApproved
                        ? 'bg-slate-900 text-white dark:bg-slate-700'
                        : 'border border-slate-300 text-slate-700 dark:border-slate-600 dark:text-slate-200'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Keep Internal Only
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
