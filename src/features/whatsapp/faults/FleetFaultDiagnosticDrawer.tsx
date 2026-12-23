import React from 'react';
import { X } from 'lucide-react';
import type { FleetFaultRecord } from './useFleetFaultStream';
import { SessionInvalidatedView } from './SessionInvalidatedView';
import { BrowserCrashRecoveryView } from './BrowserCrashRecoveryView';
import { HeartbeatAndLockStatusCard } from './HeartbeatAndLockStatusCard';

export interface FleetFaultDiagnosticDrawerProps {
  fault: FleetFaultRecord | null;
  onClose: () => void;
  onRefreshRows: () => void;
  onGeneratePairingCode: (simId: string) => void;
  onForceRelaunch: (simId: string) => void;
}

export const FleetFaultDiagnosticDrawer: React.FC<FleetFaultDiagnosticDrawerProps> = ({
  fault,
  onClose,
  onRefreshRows,
  onGeneratePairingCode,
  onForceRelaunch,
}) => {
  if (!fault) return null;

  const handleClose = () => {
    onRefreshRows();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-xl dark:bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Fleet Fault Diagnostics
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">SIM: {fault.simId}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close fault diagnostics"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex-1 overflow-y-auto">
          {fault.faultCode === 'SESSION_INVALIDATED' && (
            <SessionInvalidatedView
              simId={fault.simId}
              maskedPhone={fault.maskedPhone}
              message={fault.message}
              onGeneratePairingCode={onGeneratePairingCode}
            />
          )}

          {fault.faultCode === 'BROWSER_CRASH' && (
            <BrowserCrashRecoveryView
              simId={fault.simId}
              attempt={fault.attempt}
              maxAttempts={fault.maxAttempts}
              stage={fault.stage}
              onForceRelaunch={onForceRelaunch}
            />
          )}

          {(fault.faultCode === 'STALE_HEARTBEAT' || fault.faultCode === 'LOCK_CONFLICT') && (
            <HeartbeatAndLockStatusCard
              simId={fault.simId}
              faultCode={fault.faultCode}
              lastHeartbeatMs={fault.lastHeartbeatMs}
              onRecovered={() => {
                onRefreshRows();
                onClose();
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
