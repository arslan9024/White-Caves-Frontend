// src/pages/serverStatus/whatsappFleet/PrimaryMasterHeroCard.tsx
import React from 'react';
import { Cpu, KeyRound, ShieldCheck, Smartphone, Wrench } from 'lucide-react';
import type { FleetSimSnapshotDTO } from './whatsappFleet.types';
import { FleetDispatchStatusBadge } from './FleetDispatchStatusBadge';
import {
  computeCooldownRemainingSeconds,
  formatCooldownMmSs,
  isSimPairing,
  isSimReady,
  resolveSimPairButtonLabel,
  resolveSimRecoverButtonLabel,
} from './fleetLifecycle.fp';
import { resolveSafeMaskedPhone } from './fleetRoles.fp';

interface PrimaryMasterHeroCardProps {
  master: FleetSimSnapshotDTO | null;
  mutating: boolean;
  onRecoverMaster: () => void;
  onPairMaster: (simId: string, phoneNumber?: string) => void;
  onOpenVault: (simId: string) => void;
}

const BOOT_STEPS = ['INITIALIZING', 'PAIRING', 'AUTHENTICATED', 'SYNCING', 'READY'];

export const PrimaryMasterHeroCard: React.FC<PrimaryMasterHeroCardProps> = ({
  master,
  mutating,
  onRecoverMaster,
  onPairMaster,
  onOpenVault,
}) => {
  if (!master) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 font-mono text-xs text-slate-500 dark:text-slate-400">
        PRIMARY MASTER (session-master) NOT FOUND IN CANONICAL SNAPSHOT
      </div>
    );
  }

  const activeIdx = BOOT_STEPS.indexOf(master.status);
  const maskedPhone = resolveSafeMaskedPhone(master);
  const isReady = isSimReady(master);
  const isPairingActive = isSimPairing(master);
  const cooldownSeconds = computeCooldownRemainingSeconds(master);
  const showPairingDrawer =
    Boolean(master.pairingCode) || master.status === 'PAIRING' || master.status === 'INITIALIZING';

  return (
    <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-slate-950 p-4 text-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-md border border-emerald-200 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/60 p-2">
            <Smartphone className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {master.label}
              </span>
              <span className="rounded bg-emerald-100 dark:bg-emerald-900/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {master.sessionId}
              </span>
              {master.roleTier && (
                <span className="rounded border border-red-200 dark:border-red-700/70 bg-red-50 dark:bg-red-950/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-700 dark:text-red-200">
                  {master.roleTier}
                </span>
              )}
              <FleetDispatchStatusBadge
                status={master.status}
                simIdOrPhone={maskedPhone || master.simId}
                onNeedsPairingClick={() => onPairMaster(master.simId, maskedPhone)}
              />
              {cooldownSeconds > 0 && (
                <span className="rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  COOLDOWN {formatCooldownMmSs(cooldownSeconds)}
                </span>
              )}
            </div>
            <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-300">
              {master.simId} · {maskedPhone} · Sent {master.sentToday}/{master.dailyLimit} (
              {master.pacingMode})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-900 px-2 py-1 font-mono text-xs text-slate-700 dark:text-slate-300">
            <Cpu className="h-3.5 w-3.5 text-cyan-400" />
            {master.ramMb != null ? `${master.ramMb}MB` : 'RAM --'}
          </span>
          <button
            type="button"
            onClick={() => onOpenVault(master.simId)}
            className="inline-flex items-center gap-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            VAULT {master.vault.generationCount}/3
          </button>
          <button
            type="button"
            disabled={mutating || isPairingActive}
            onClick={() => onPairMaster(master.simId, maskedPhone)}
            className="inline-flex items-center gap-1 rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 font-mono text-xs text-amber-700 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 disabled:opacity-50"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {resolveSimPairButtonLabel(master)}
          </button>
          <button
            type="button"
            disabled={mutating || isPairingActive || master.vault.generationCount === 0}
            onClick={onRecoverMaster}
            className="inline-flex items-center gap-1 rounded border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/60 px-2.5 py-1 font-mono text-xs text-red-700 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/60 disabled:opacity-50"
          >
            <Wrench className="h-3.5 w-3.5" />
            {resolveSimRecoverButtonLabel(master)}
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-5 gap-1.5">
        {BOOT_STEPS.map((step, idx) => {
          const reached =
            activeIdx >= idx || master.status === 'READY' || master.status === 'CONNECTED';
          return (
            <div
              key={step}
              className={`rounded px-2 py-1 text-center font-mono text-[10px] ${
                reached
                  ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {step}
            </div>
          );
        })}
      </div>

      {showPairingDrawer && (
        <div className="mt-3 flex items-center justify-between rounded border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 font-mono text-xs">
          <span className="text-amber-800 dark:text-amber-200">8-DIGIT PAIRING CODE:</span>
          <span className="text-base font-bold tracking-widest text-amber-700 dark:text-amber-300">
            {master.pairingCode || 'AWAITING CODE...'}
          </span>
        </div>
      )}
    </div>
  );
};
