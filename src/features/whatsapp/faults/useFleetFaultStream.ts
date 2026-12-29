import { useEffect, useState } from 'react';
import type { WhatsAppFaultCode } from './faultPresentation.fp';

export interface FleetFaultRecord {
  phoneDigits: string;
  faultCode: WhatsAppFaultCode;
  maskedPhone?: string | null;
  requiresRelink?: boolean;
  message?: string;
  stage?: 'INITIALIZING' | 'SYNCING' | 'READY' | 'FAILED';
  attempt?: number;
  maxAttempts?: number;
  lastHeartbeatMs?: number | null;
  timestamp: string;
}

export interface FleetSocketLike {
  on: (event: string, listener: (payload: FleetFaultRecord) => void) => void;
  off: (event: string, listener: (payload: FleetFaultRecord) => void) => void;
}

/**
 * React Hook — Live Socket.IO Fault & Heartbeat Subscription (StrictMode-safe).
 */
export function useFleetFaultStream(socket: FleetSocketLike | null | undefined) {
  const [faultsBySim, setFaultsBySim] = useState<Map<string, FleetFaultRecord>>(() => new Map());

  useEffect(() => {
    if (!socket) return;

    const handleFault = (payload: FleetFaultRecord) => {
      if (!payload?.phoneDigits) return;
      setFaultsBySim(prev => {
        const next = new Map(prev);
        next.set(payload.phoneDigits, payload);
        return next;
      });
    };

    const handleRecovered = (payload: FleetFaultRecord) => {
      if (!payload?.phoneDigits) return;
      setFaultsBySim(prev => {
        if (!prev.has(payload.phoneDigits)) return prev;
        const next = new Map(prev);
        next.delete(payload.phoneDigits);
        return next;
      });
    };

    const handleUpdate = (payload: FleetFaultRecord) => {
      if (!payload?.phoneDigits) return;
      setFaultsBySim(prev => {
        if (!prev.has(payload.phoneDigits)) return prev;
        const next = new Map(prev);
        const existing = next.get(payload.phoneDigits)!;
        next.set(payload.phoneDigits, { ...existing, ...payload });
        return next;
      });
    };

    socket.on('whatsapp:fleet:fault', handleFault);
    socket.on('whatsapp:fleet:recovered', handleRecovered);
    socket.on('whatsapp:fleet:update', handleUpdate);

    return () => {
      socket.off('whatsapp:fleet:fault', handleFault);
      socket.off('whatsapp:fleet:recovered', handleRecovered);
      socket.off('whatsapp:fleet:update', handleUpdate);
    };
  }, [socket]);

  return { faultsBySim };
}
