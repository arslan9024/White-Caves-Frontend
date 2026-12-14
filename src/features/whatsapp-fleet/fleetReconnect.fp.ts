/**
 * fleetReconnect.fp.ts — Pure status badge mapper & error formatter for WhatsApp SIM Fleet.
 * AEG-042 (<350 lines) | AEG-046 (Pure FP)
 */

export type FleetSimUiStatus =
  | 'DISCONNECTED'
  | 'PAIRING'
  | 'PAIRED'
  | 'PAIRED_STALE'
  | 'RECONNECTING'
  | 'READY'
  | 'AUTH_EXPIRED'
  | 'UNDER_REVIEW';

export interface SimReconnectBadge {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  canReconnect: boolean;
  requiresForceRePair: boolean;
}

export function mapSimReconnectBadge(
  status: FleetSimUiStatus | string,
  socketConnected: boolean
): SimReconnectBadge {
  if (status === 'RECONNECTING') {
    return {
      label: 'Reconnecting…',
      tone: 'info',
      canReconnect: false,
      requiresForceRePair: false,
    };
  }
  if (status === 'AUTH_EXPIRED') {
    return {
      label: 'Session Revoked — Re-Pair Required',
      tone: 'danger',
      canReconnect: true,
      requiresForceRePair: true,
    };
  }
  if ((status === 'PAIRED' && !socketConnected) || status === 'PAIRED_STALE') {
    return {
      label: 'Stale Session — Reconnect / Re-Pair Required',
      tone: 'warning',
      canReconnect: true,
      requiresForceRePair: true,
    };
  }
  if (status === 'READY' || (status === 'PAIRED' && socketConnected)) {
    return {
      label: 'Ready',
      tone: 'success',
      canReconnect: false,
      requiresForceRePair: false,
    };
  }
  if (status === 'PAIRING') {
    return {
      label: 'Pairing…',
      tone: 'info',
      canReconnect: false,
      requiresForceRePair: false,
    };
  }
  return {
    label: status || 'Disconnected',
    tone: 'neutral',
    canReconnect: true,
    requiresForceRePair: false,
  };
}

export function formatReconnectError(err: unknown): string {
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  if (typeof err === 'string' && err.trim().length > 0) {
    return err;
  }
  return 'Reconnect failed. Try Force Re-Pair if the phone session was unlinked.';
}
