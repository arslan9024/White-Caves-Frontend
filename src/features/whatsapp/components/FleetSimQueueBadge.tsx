// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetSimQueueBadge.tsx
// AEGIS V6.0 | Live SIM Hydration Queue Status Pill (< 350 lines, AEG-042)
// ============================================================================

import React, { useEffect, useState } from 'react';
import { Clock, Loader2 } from 'lucide-react';
import socketService from '../../../services/socketService';

export type SimQueueStage = 'QUEUED_BEHIND_MASTER' | 'LAUNCHING' | 'COMPLETED';

export interface SimQueueTelemetryEvent {
  readonly phoneDigits: string;
  readonly position: number;
  readonly totalQueued: number;
  readonly status: SimQueueStage;
}

export interface FleetSimQueueBadgeProps {
  readonly phoneDigits: string;
  readonly onQueueStateChange?: (isQueuedOrLaunching: boolean) => void;
}

export const FleetSimQueueBadge: React.FC<FleetSimQueueBadgeProps> = ({
  phoneDigits,
  onQueueStateChange,
}) => {
  const [queueEvent, setQueueEvent] = useState<SimQueueTelemetryEvent | null>(null);

  useEffect(() => {
    const handleQueue = (payload: SimQueueTelemetryEvent) => {
      if (payload.phoneDigits !== phoneDigits) return;
      if (payload.status === 'COMPLETED') {
        setQueueEvent(null);
        onQueueStateChange?.(false);
        return;
      }
      setQueueEvent(payload);
      onQueueStateChange?.(true);
    };

    const socket = (
      socketService as unknown as {
        socket?: {
          on: (ev: string, cb: (p: SimQueueTelemetryEvent) => void) => void;
          off: (ev: string, cb: (p: SimQueueTelemetryEvent) => void) => void;
        };
      }
    ).socket;
    if (!socket) return;

    socket.on('whatsapp:fleet:queue', handleQueue);
    return () => {
      socket.off('whatsapp:fleet:queue', handleQueue);
    };
  }, [phoneDigits, onQueueStateChange]);

  if (!queueEvent) return null;

  const isLaunching = queueEvent.status === 'LAUNCHING';
  const label = isLaunching
    ? 'Launching Browser...'
    : `Queued (#${queueEvent.position} — Waiting for Master)`;

  return (
    <span
      data-testid={`fleet-sim-queue-badge-${phoneDigits}`}
      className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
        isLaunching
          ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-300'
          : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300'
      }`}
    >
      {isLaunching ? (
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
      ) : (
        <Clock className="h-3 w-3" aria-hidden="true" />
      )}
      {label}
    </span>
  );
};
