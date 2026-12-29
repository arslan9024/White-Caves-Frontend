import React from 'react';
import { Wifi, WifiOff, ShieldAlert } from 'lucide-react';
import { useFleetTelemetrySocket } from '../hooks/whatsapp/useFleetTelemetrySocket';
import { useWhatsAppFleet, type PoolAccountSummary } from '../hooks/whatsapp/useWhatsAppFleet';
import { FleetSimControlActions } from '../components/WhatsApp/FleetSimControlActions';
import { maskPhoneDigitsForDisplay } from '../../shared/domain/whatsappPhoneDigits.fp';

export interface WhatsAppFleetPageProps {
  readonly socketUrl: string;
  readonly subscribeSocketAuthToken: (cb: (token: string | null) => void) => () => void;
  readonly fetchFleetFn: () => Promise<PoolAccountSummary[]>;
  readonly onPauseSession: (phoneDigits: string) => void;
  readonly onResumeSession: (phoneDigits: string) => void;
}

export const WhatsAppFleetPage: React.FC<WhatsAppFleetPageProps> = ({
  socketUrl,
  subscribeSocketAuthToken,
  fetchFleetFn,
  onPauseSession,
  onResumeSession,
}) => {
  const telemetry = useFleetTelemetrySocket(socketUrl, subscribeSocketAuthToken);
  const fleet = useWhatsAppFleet(fetchFleetFn);

  const isStale =
    !telemetry.socketConnected ||
    (telemetry.lastSyncedAt !== null && Date.now() - telemetry.lastSyncedAt > 60_000);

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">WhatsApp Fleet Control Plane</h1>
        <div className="flex items-center gap-2 text-xs">
          {telemetry.socketConnected ? (
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <Wifi className="h-4 w-4" /> Live
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-600">
              <WifiOff className="h-4 w-4" /> Reconnecting
            </span>
          )}
          {isStale && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">Stale Telemetry</span>
          )}
        </div>
      </div>

      {telemetry.quarantineAlerts.length > 0 && (
        <div className="flex items-center justify-between rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" />
            {telemetry.quarantineAlerts.length} vault quarantine / rollback alert(s) detected.
          </span>
          <button
            type="button"
            onClick={telemetry.clearQuarantineAlerts}
            className="text-xs font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-2">
        {fleet.poolAccounts.map((acc, idx) => (
          <div
            key={acc.phoneDigits}
            className="flex items-center justify-between rounded border border-slate-200 bg-white p-3"
          >
            <div>
              <div className="font-medium text-slate-900">
                Slot #{idx} ({acc.maskedE164 || maskPhoneDigitsForDisplay(acc.phoneDigits)})
              </div>
              <div className="text-xs text-slate-500">
                Status: {telemetry.latestSimStatuses[acc.phoneDigits] ?? acc.status}
              </div>
            </div>
            <FleetSimControlActions
              phoneDigits={acc.phoneDigits}
              isPaused={acc.isPaused}
              consecutiveProbeFailures={acc.consecutiveProbeFailures}
              lastSnapshotAtMs={acc.lastSnapshotAtMs}
              onPauseSession={onPauseSession}
              onResumeSession={onResumeSession}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
