// src/pages/serverStatus/TuiWhatsAppAccountItem.tsx
import React from 'react';
import { Wifi, WifiOff, QrCode, PlugZap, Pencil, Trash2 } from 'lucide-react';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';
import { getPairedStatusHint } from './pairedStatusHint.fp';
import { getFleetActionState } from './fleetActionState.fp';

interface TuiWhatsAppAccountItemProps {
  acc: WhatsAppFleetAccount;
  isReconnecting: boolean;
  reconnectingAll: boolean;
  onReconnect: (acc: WhatsAppFleetAccount) => void;
  onPair: (acc: WhatsAppFleetAccount) => void;
  onEdit: (acc: WhatsAppFleetAccount) => void;
  onDelete: (id: string) => void;
}

export const TuiWhatsAppAccountItem: React.FC<TuiWhatsAppAccountItemProps> = React.memo(
  ({ acc, isReconnecting, reconnectingAll, onReconnect, onPair, onEdit, onDelete }) => {
    const isOnline = acc.status === 'ONLINE';
    const isPaired = acc.status === 'PAIRED';
    const isPairing = acc.status === 'PAIRING';
    const statusHint = getPairedStatusHint(acc.status);
    const fleetAction = getFleetActionState(acc.status);
    const useFleetAction = [
      'UNPAIRED',
      'LOGGED_OUT',
      'AUTH_FAILURE',
      'DISCONNECTED',
      'READY',
      'UNDER_REVIEW',
    ].includes(acc.status);
    const ctaLabel = useFleetAction ? fleetAction.actionLabel : statusHint.actionLabel;
    const shouldOpenPairModal = useFleetAction
      ? fleetAction.openPairingModal
      : !statusHint.canReconnectWithoutScan;

    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-mono font-semibold truncate">{acc.label}</span>
          {isPairing ? (
            <button
              type="button"
              onClick={() => onPair(acc)}
              title="Click to get a new pairing code"
              className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 cursor-pointer"
            >
              <QrCode className="w-2.5 h-2.5" />
              {acc.status}
            </button>
          ) : (
            <span
              title={statusHint.label}
              className={`inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded ${
                isOnline
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : isPaired
                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {isOnline ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5" />}
              {acc.status}
            </span>
          )}
        </div>
        <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">{acc.phone}</div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
          <span>
            HB:{' '}
            {acc.lastHeartbeatMs != null ? `${acc.lastHeartbeatMs}ms` : isOnline ? 'LIVE' : 'STALE'}
          </span>
          <span>
            Probation: {acc.consecutiveCleanSends ?? 0}/{acc.recoveryThreshold ?? 15}
          </span>
          <span>
            Vault:{' '}
            {acc.vaultStatus?.quarantinedCount
              ? `${acc.vaultStatus.quarantinedCount} Quarantined`
              : `${acc.vaultStatus?.verifiedSnapshots ?? 3}/3 Verified`}
          </span>
          <span>
            Eligible:{' '}
            {acc.nextEligibleAtMs && acc.nextEligibleAtMs > Date.now()
              ? `${Math.ceil((acc.nextEligibleAtMs - Date.now()) / 1000)}s`
              : acc.cooldownRemainingSeconds
                ? `${acc.cooldownRemainingSeconds}s`
                : 'NOW'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
            {acc.role}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(acc)}
              className="p-0.5 text-slate-400 hover:text-sky-500"
              title="Edit SIM"
            >
              <Pencil className="w-3 h-3" />
            </button>
            {acc.isCustom && (
              <button
                type="button"
                onClick={() => onDelete(acc.id)}
                className="p-0.5 text-slate-400 hover:text-[#E31E24]"
                title="Remove Hunter"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
            {ctaLabel && (
              <button
                type="button"
                disabled={isReconnecting || reconnectingAll}
                onClick={() => (shouldOpenPairModal ? onPair(acc) : onReconnect(acc))}
                title={statusHint.label}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[#E31E24]/40 text-[#E31E24] hover:bg-[#E31E24]/10 disabled:opacity-45"
              >
                <PlugZap className="w-2.5 h-2.5" />
                <span>{isReconnecting ? '...' : ctaLabel}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);
