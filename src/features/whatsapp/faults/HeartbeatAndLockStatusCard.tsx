import React, { useState } from 'react';
import { WHATSAPP_FLEET_API_ROUTES } from '../whatsappFleetApi.constants';
import { Activity, Lock } from 'lucide-react';
import { executeApiFetch } from '../../../hooks/api/apiFetchCore.fp';
import { mapFaultToPresentation, type WhatsAppFaultCode } from './faultPresentation.fp';

export interface HeartbeatAndLockStatusCardProps {
  phoneDigits: string;
  faultCode: Extract<WhatsAppFaultCode, 'STALE_HEARTBEAT' | 'LOCK_CONFLICT'>;
  lastHeartbeatMs?: number | null;
  onRecovered?: (phoneDigits: string) => void;
}

export const HeartbeatAndLockStatusCard: React.FC<HeartbeatAndLockStatusCardProps> = ({
  phoneDigits,
  faultCode,
  lastHeartbeatMs,
  onRecovered,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const vm = mapFaultToPresentation(faultCode);

  const ageSeconds =
    lastHeartbeatMs != null ? Math.max(0, Math.round((Date.now() - lastHeartbeatMs) / 1000)) : null;

  const handleRecover = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await executeApiFetch<{ ok: boolean }>({
        url: WHATSAPP_FLEET_API_ROUTES.simRecover(phoneDigits),
        method: 'POST',
        body: JSON.stringify({ faultCode }),
      });
      onRecovered?.(phoneDigits);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recovery request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-red-500/10 p-2 text-red-500">
          {faultCode === 'LOCK_CONFLICT' ? (
            <Lock className="h-5 w-5" />
          ) : (
            <Activity className="h-5 w-5" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{vm.title}</h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${vm.badgeClass}`}
            >
              {ageSeconds !== null ? `${ageSeconds}s ago` : 'No heartbeat'}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{vm.summary}</p>
          {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
          <div className="mt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={handleRecover}
              className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              {submitting ? 'Probing...' : vm.ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
