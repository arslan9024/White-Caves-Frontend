import React, { useCallback, useEffect, useState } from 'react';
import { QrCode, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import {
  FLEET_HEALTH_ENDPOINT,
  FLEET_LINK_REFRESH_MS,
  FLEET_TONE_CLASSES,
} from './fleetLinkSync.constants';
import {
  normalizeFleetHealthSnapshot,
  type FleetHealthPayload,
  type FleetLinkSummary,
} from './fleetLinkSync.fp';

export interface Inbox3FleetStatusStripProps {
  readonly apiBase: string;
}

export const Inbox3FleetStatusStrip: React.FC<Inbox3FleetStatusStripProps> = ({ apiBase }) => {
  const [summary, setSummary] = useState<FleetLinkSummary>(() =>
    normalizeFleetHealthSnapshot(null)
  );
  const [refreshing, setRefreshing] = useState(false);

  const fetchFleetHealth = useCallback(async () => {
    setRefreshing(true);
    try {
      const payload = await executeApiFetch<FleetHealthPayload>({
        url: `${apiBase}${FLEET_HEALTH_ENDPOINT}`,
        method: 'GET',
        maxRetries: 0,
      });
      setSummary(normalizeFleetHealthSnapshot(payload));
    } catch {
      setSummary(prev => ({ ...prev, isLinkedOnline: false, tone: 'rose' }));
    } finally {
      setRefreshing(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void fetchFleetHealth();
    const timer = window.setInterval(() => {
      void fetchFleetHealth();
    }, FLEET_LINK_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [fetchFleetHealth]);

  return (
    <div
      className="px-4 py-2 bg-[#0F172A] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200"
      data-testid="inbox3-fleet-status-strip"
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-bold text-[11px] ${FLEET_TONE_CLASSES[summary.tone]}`}
        >
          {summary.isLinkedOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          {summary.isLinkedOnline ? 'TUI/GUI LINKED ONLINE' : 'WHATSAPP FLEET OFFLINE'}
        </span>
        <span className="text-slate-300 font-semibold">{summary.primaryLabel}</span>
        <span className="text-slate-400">
          {summary.online}/{summary.total} Online
          {summary.needsPairing > 0 ? ` · ${summary.needsPairing} Needs Pairing` : ''}
        </span>
        {summary.primaryPairingCode && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono font-bold">
            <QrCode size={11} /> Pair: {summary.primaryPairingCode}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => void fetchFleetHealth()}
        disabled={refreshing}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer disabled:opacity-50"
      >
        <RefreshCw size={11} className={refreshing ? 'animate-spin' : ''} /> Sync Fleet
      </button>
    </div>
  );
};
