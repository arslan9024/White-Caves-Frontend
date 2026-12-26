import React, { useEffect, useState } from 'react';
import { FLOOR10_EBITDA_ENDPOINT } from './Floor10EbitdaCard.constants';
import { AlertTriangle, Building2, CheckCircle2, TrendingUp } from 'lucide-react';

type EbitdaDivision = 'LEASING' | 'SECONDARY_SALES' | 'PROPERTY_MANAGEMENT';
type EbitdaHealthStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL';

interface DepartmentalEbitdaBreakdown {
  readonly division: EbitdaDivision;
  readonly grossCommissionExclVat: number;
  readonly directAgentSplits: number;
  readonly operatingExpenses: number;
  readonly ebitda: number;
  readonly ebitdaMarginPct: number;
  readonly status: EbitdaHealthStatus;
}

interface EbitdaReport {
  readonly periodStartIso: string;
  readonly periodEndIso: string;
  readonly grossCommissionExclVat: number;
  readonly ebitda: number;
  readonly ebitdaMarginPct: number;
  readonly uaeCorporateTaxProvision: number;
  readonly netIncome: number;
  readonly status: EbitdaHealthStatus;
}

interface EbitdaQueryResponse {
  readonly ok: boolean;
  readonly report: EbitdaReport;
  readonly divisions: readonly DepartmentalEbitdaBreakdown[];
  readonly cashFlowDivergenceAed: number;
}

const DIVISION_LABELS: Record<EbitdaDivision, string> = {
  LEASING: 'Leasing',
  SECONDARY_SALES: 'Secondary Sales',
  PROPERTY_MANAGEMENT: 'Property Mgmt',
};

const STATUS_BADGE_CLASSES: Record<EbitdaHealthStatus, string> = {
  HEALTHY: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  WARNING: 'bg-amber-50 text-amber-700 border-amber-200',
  CRITICAL: 'bg-red-50 text-[#E31E24] border-red-200',
};

export const Floor10EbitdaCard: React.FC<{
  readonly fromIso?: string;
  readonly toIso?: string;
}> = ({ fromIso, toIso }) => {
  const [data, setData] = useState<EbitdaQueryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ division: 'ALL' });
    if (fromIso) params.set('from', fromIso);
    if (toIso) params.set('to', toIso);

    setLoading(true);
    fetch(`${FLOOR10_EBITDA_ENDPOINT}?${params.toString()}`, { credentials: 'include' })
      .then(async res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as EbitdaQueryResponse;
      })
      .then(payload => {
        if (active) {
          setData(payload);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load EBITDA');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fromIso, toIso]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-10 w-56 animate-pulse rounded bg-slate-100" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-5 text-sm text-[#E31E24] shadow-sm">
        Floor 10 EBITDA unavailable: {error ?? 'No data'}
      </div>
    );
  }

  const { report, divisions, cashFlowDivergenceAed } = data;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 text-[#0F172A] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E31E24]/10 text-[#E31E24]">
            <TrendingUp className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Floor 10 · Live EBITDA Engine
            </h3>
            <p className="text-xs text-slate-400">
              {report.periodStartIso} → {report.periodEndIso} (Excl. 5% FTA VAT)
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_BADGE_CLASSES[report.status]}`}
        >
          {report.status === 'HEALTHY' ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5" />
          )}
          {report.status} · {report.ebitdaMarginPct.toFixed(2)}%
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-[#0F172A] p-4 text-white">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-300">
            Live EBITDA
          </div>
          <div className="mt-1 text-2xl font-bold">
            AED {report.ebitda.toLocaleString('en-AE', { maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
            UAE Corp Tax (9% &gt; 375k)
          </div>
          <div className="mt-1 text-xl font-bold text-[#0F172A]">
            AED{' '}
            {report.uaeCorporateTaxProvision.toLocaleString('en-AE', { maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Net Income
          </div>
          <div className="mt-1 text-xl font-bold text-[#0F172A]">
            AED {report.netIncome.toLocaleString('en-AE', { maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {cashFlowDivergenceAed > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Cash Flow Divergence Warning: AED{' '}
            {cashFlowDivergenceAed.toLocaleString('en-AE', { maximumFractionDigits: 2 })} in
            uncleared PDCs not yet realized as cash.
          </span>
        </div>
      )}

      <div className="mt-5">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Building2 className="h-3.5 w-3.5 text-[#E31E24]" />
          Divisional Split
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {divisions.map(div => (
            <div
              key={div.division}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{DIVISION_LABELS[div.division]}</span>
                <span className="font-semibold text-[#0F172A]">
                  {div.ebitdaMarginPct.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#0F172A]">
                AED {div.ebitda.toLocaleString('en-AE', { maximumFractionDigits: 0 })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Floor10EbitdaCard;
