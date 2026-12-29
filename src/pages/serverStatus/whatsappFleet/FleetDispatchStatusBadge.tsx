// src/pages/serverStatus/whatsappFleet/FleetDispatchStatusBadge.tsx
import React from 'react';
import { Lock, Moon, Radio, WifiOff } from 'lucide-react';
import { resolveFleetDispatchBadge, type FleetDispatchMode } from './fleetDispatchBadge.fp';

export interface FleetDispatchStatusBadgeProps {
  status?: string | null;
  phoneOrMasked?: string | null;
  serverDispatchMode?: FleetDispatchMode | null;
  nextDispatchWindowLabel?: string | null;
  queuedCount?: number | null;
  nextTestId?: string;
  queuedTestId?: string;
  onNeedsPairingClick?: () => void;
}

export const FleetDispatchStatusBadge: React.FC<FleetDispatchStatusBadgeProps> = React.memo(
  ({
    status,
    phoneOrMasked,
    serverDispatchMode,
    nextDispatchWindowLabel,
    queuedCount,
    nextTestId = 'fleet-dispatch-next-window',
    queuedTestId = 'fleet-dispatch-queued',
    onNeedsPairingClick,
  }) => {
    const meta = resolveFleetDispatchBadge({
      status,
      phoneOrMasked,
      serverDispatchMode,
      nextDispatchWindowLabel,
    });

    const Icon =
      meta.mode === 'DISPATCHING'
        ? Radio
        : meta.mode === 'STANDBY_CURFEW'
          ? Moon
          : meta.mode === 'UNDER_REVIEW'
            ? Lock
            : WifiOff;

    const upperStatus = String(status ?? '').toUpperCase();
    const isNeedsPairingClickable =
      (upperStatus === 'NEEDS_PAIRING' || upperStatus === 'DISCONNECTED') &&
      typeof onNeedsPairingClick === 'function';

    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        {isNeedsPairingClickable ? (
          <button
            type="button"
            onClick={onNeedsPairingClick}
            title="Click to open pairing / recovery modal"
            data-testid="fleet-dispatch-badge"
            data-dispatch-mode={meta.mode}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold cursor-pointer transition hover:brightness-110 ${meta.className}`}
          >
            <Icon className="h-3 w-3 shrink-0" />
            {meta.label}
          </button>
        ) : (
          <span
            data-testid="fleet-dispatch-badge"
            data-dispatch-mode={meta.mode}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${meta.className}`}
          >
            <Icon className="h-3 w-3 shrink-0" />
            {meta.label}
          </span>
        )}
        {meta.mode === 'STANDBY_CURFEW' && meta.nextWindowLabel && (
          <span
            data-testid={nextTestId}
            className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300"
          >
            Next: {meta.nextWindowLabel}
          </span>
        )}
        {meta.mode === 'STANDBY_CURFEW' && typeof queuedCount === 'number' && (
          <span
            data-testid={queuedTestId}
            className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300"
          >
            Queued: {queuedCount}
          </span>
        )}
      </span>
    );
  }
);
