import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { RefreshCw, Flame, Snowflake, ThermometerSun, ShieldCheck } from 'lucide-react';
import { maskPhoneDigitsForDisplay } from '../../../shared/domain/whatsappPhoneDigits.fp';

export interface FleetReconcileResult {
  dryRun: boolean;
  fleetSummary: {
    simsScanned: number;
    simsSkippedOffline: number;
    chatsInspected: number;
    promotedToCold: number;
    promotedToWarm: number;
    escalatedToMasterHot: number;
    perSimCounts: Record<string, Record<'ICE_COLD' | 'COLD' | 'WARM' | 'HOT', number>>;
    durationMs: number;
  };
}

export const TuiFleetReconcileCard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FleetReconcileResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [livePromotions, setLivePromotions] = useState(0);

  useEffect(() => {
    const socket = io({ path: '/socket.io', transports: ['websocket', 'polling'] });
    socket.on('fleet:lead:promoted', (payload: { toTemp?: string; phoneDigits?: string }) => {
      setLivePromotions(prev => prev + 1);
      setResult(prev => {
        if (!prev) return prev;
        const summary = { ...prev.fleetSummary };
        if (payload.toTemp === 'COLD') summary.promotedToCold += 1;
        if (payload.toTemp === 'WARM') summary.promotedToWarm += 1;
        if (payload.toTemp === 'HOT') summary.escalatedToMasterHot += 1;
        return { ...prev, fleetSummary: summary };
      });
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const runReconcile = async (dryRun: boolean): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/leads/reconcile-fleet?dryRun=${dryRun}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as FleetReconcileResult & {
        success?: boolean;
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Reconciliation request failed');
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            WhatsApp Fleet Temperature Reconciliation
          </h3>
          <p className="text-xs text-slate-500">
            4-Stage Pipeline: ICE_COLD → COLD → WARM → HOT (Master Account Escalation)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void runReconcile(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-slate-600" />
            {loading ? 'Running...' : 'Dry-Run Audit'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void runReconcile(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Reconcile Fleet Now
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Snowflake className="h-3.5 w-3.5 text-sky-500" />
                Chats Inspected
              </div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                {result.fleetSummary.chatsInspected}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Snowflake className="h-3.5 w-3.5 text-blue-600" />
                Promoted → COLD
              </div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                {result.fleetSummary.promotedToCold}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <ThermometerSun className="h-3.5 w-3.5 text-amber-500" />
                Promoted → WARM
              </div>
              <div className="mt-1 text-lg font-bold text-slate-900">
                {result.fleetSummary.promotedToWarm}
              </div>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-red-700">
                <Flame className="h-3.5 w-3.5 text-red-500" />
                Master HOT
              </div>
              <div className="mt-1 text-lg font-bold text-red-700">
                {result.fleetSummary.escalatedToMasterHot}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">SIM</th>
                  <th className="px-3 py-2 text-right font-semibold">ICE_COLD</th>
                  <th className="px-3 py-2 text-right font-semibold">COLD</th>
                  <th className="px-3 py-2 text-right font-semibold">WARM</th>
                  <th className="px-3 py-2 text-right font-semibold text-red-600">HOT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {Object.entries(result.fleetSummary.perSimCounts).map(([phoneDigits, counts]) => (
                  <tr key={phoneDigits} className="hover:bg-slate-50">
                    <td className="px-3 py-1.5 font-mono font-medium text-slate-800">
                      {maskPhoneDigitsForDisplay(phoneDigits)}
                    </td>
                    <td className="px-3 py-1.5 text-right text-slate-600">{counts.ICE_COLD}</td>
                    <td className="px-3 py-1.5 text-right text-blue-600">{counts.COLD}</td>
                    <td className="px-3 py-1.5 text-right text-amber-600">{counts.WARM}</td>
                    <td className="px-3 py-1.5 text-right font-semibold text-red-600">
                      {counts.HOT}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-slate-500">
            Mode:{' '}
            <span className="font-semibold text-slate-700">
              {result.dryRun ? 'DRY-RUN' : 'LIVE'}
            </span>{' '}
            · SIMs Scanned: {result.fleetSummary.simsScanned} · Skipped Offline:{' '}
            {result.fleetSummary.simsSkippedOffline} · Duration: {result.fleetSummary.durationMs}ms
          </div>
        </div>
      )}
    </div>
  );
};
