import React from 'react';
import { Building2, CheckCircle2, FileSignature, ShieldAlert } from 'lucide-react';
import type { SalesTrackType } from './salesPipeline.types';

export interface SalesTransferGateCardProps {
  dealRef: string;
  track: SalesTrackType;
  salePriceAed: number;
  dldTransferFeeAed: number;
  grossCommissionAed: number;
  gatePassed: boolean;
  blockers: readonly string[];
  onProceedTransfer?: () => void;
}

export const SalesTransferGateCard: React.FC<SalesTransferGateCardProps> = ({
  dealRef,
  track,
  salePriceAed,
  dldTransferFeeAed,
  grossCommissionAed,
  gatePassed,
  blockers,
  onProceedTransfer,
}) => {
  const trackLabel =
    track === 'BUY_SELL_OFF_PLAN' ? 'Off-Plan Sale (Oqood)' : 'Secondary Sale (Form F / NOC)';

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
            <Building2 className="h-4 w-4 text-red-500" />
            {trackLabel}
          </h3>
          <p className="text-xs text-slate-500">Deal Ref: {dealRef}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            gatePassed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {gatePassed ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5" />
          )}
          {gatePassed ? 'DLD Gate Cleared' : `${blockers.length} Blocker(s)`}
        </span>
      </div>

      <dl className="mb-4 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500">Sale Price</dt>
          <dd className="font-semibold text-slate-900">
            AED {salePriceAed.toLocaleString('en-AE')}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">DLD Fee (4%)</dt>
          <dd className="font-semibold text-slate-900">
            AED {dldTransferFeeAed.toLocaleString('en-AE')}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Commission (2%)</dt>
          <dd className="font-semibold text-red-600">
            AED {grossCommissionAed.toLocaleString('en-AE')}
          </dd>
        </div>
      </dl>

      <button
        type="button"
        disabled={!gatePassed}
        onClick={onProceedTransfer}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
      >
        <FileSignature className="h-4 w-4" />
        Proceed to DLD / Oqood Transfer
      </button>
    </section>
  );
};
