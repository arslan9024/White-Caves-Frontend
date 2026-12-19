// src/pages/serverStatus/whatsappFleet/FleetRecoveryVaultDrawer.tsx
import React from 'react';
import { ShieldAlert, ShieldCheck, X } from 'lucide-react';
import type { FleetSimSnapshotDTO } from './whatsappFleet.types';
import { resolveSafeMaskedPhone } from './fleetRoles.fp';

interface FleetRecoveryVaultDrawerProps {
  sim: FleetSimSnapshotDTO | null;
  onClose: () => void;
}

export const FleetRecoveryVaultDrawer: React.FC<FleetRecoveryVaultDrawerProps> = ({
  sim,
  onClose,
}) => {
  if (!sim) return null;

  const generations = [
    { key: 'GOLDEN', meta: sim.vault.golden },
    { key: 'PREVIOUS', meta: sim.vault.previous },
    { key: 'LATEST', meta: sim.vault.latest },
  ];

  return (
    <div className="rounded-lg border border-cyan-200 dark:border-cyan-800/70 bg-white dark:bg-slate-950 p-4 font-mono text-xs text-slate-700 dark:text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          {sim.vault.quarantined ? (
            <ShieldAlert className="h-4 w-4 text-red-400" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          )}
          <span className="font-bold text-slate-900 dark:text-white">
            SHA-256 VAULT INSPECTOR · {sim.sessionId} ({resolveSafeMaskedPhone(sim)})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {generations.map(({ key, meta }) => (
          <div
            key={key}
            className={`rounded border p-2.5 ${
              meta.exists
                ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/20'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span>{key}</span>
              <span>{meta.exists ? 'VALID' : 'EMPTY'}</span>
            </div>
            <div className="mt-1 truncate text-[11px] text-slate-400">
              SHA256: {meta.sha256 ? meta.sha256.slice(0, 16) : '--'}
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              {meta.createdAt ? new Date(meta.createdAt).toLocaleString() : 'No snapshot'}
            </div>
          </div>
        ))}
      </div>

      {sim.vault.quarantined && (
        <div className="mt-3 rounded border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-red-700 dark:text-red-300">
          QUARANTINE ACTIVE: {sim.vault.quarantineReason || 'Corrupt or locked session profile'}
        </div>
      )}
    </div>
  );
};
