import React from 'react';
import { HEALTH_STYLES } from './acquisitionKpiStrip.constants';
import type { AcquisitionKpiStripProps } from './acquisitionKpiStrip.types';

const formatAed = (value: number | null): string =>
  value === null ? '—' : `${value.toLocaleString('en-AE', { maximumFractionDigits: 0 })} AED`;

const formatRoas = (value: number | null): string =>
  value === null ? '—' : `${value.toFixed(2)}x`;

export const AcquisitionKpiStrip: React.FC<AcquisitionKpiStripProps> = ({
  title = 'Acquisition & ROAS Telemetry (Ex-VAT)',
  metrics,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
        Loading Floor 2 / Floor 10 acquisition telemetry...
      </div>
    );
  }

  return (
    <section
      aria-label={title}
      className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">{title}</h3>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${HEALTH_STYLES[metrics.health]}`}
        >
          {metrics.health}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Ad & Portal Spend</div>
          <div className="mt-1 text-sm font-bold text-white">{formatAed(metrics.spendAed)}</div>
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Closed Deals</div>
          <div className="mt-1 text-sm font-bold text-white">{metrics.closedDeals}</div>
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">CAC / Deal</div>
          <div className="mt-1 text-sm font-bold text-sky-400">{formatAed(metrics.cacAed)}</div>
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Gross ROAS</div>
          <div className="mt-1 text-sm font-bold text-emerald-400">
            {formatRoas(metrics.grossRoas)}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">Net Agency ROAS</div>
          <div className="mt-1 text-sm font-bold text-indigo-400">
            {formatRoas(metrics.netRoas)}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
          <div className="text-[11px] text-slate-400">EBITDA Impact</div>
          <div
            className={`mt-1 text-sm font-bold ${
              metrics.marketingEbitdaContributionAed >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatAed(metrics.marketingEbitdaContributionAed)}
          </div>
        </div>
      </div>
    </section>
  );
};
