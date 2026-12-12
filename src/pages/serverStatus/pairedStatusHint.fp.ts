/**
 * Pure FP helper for deriving actionable UI status hints when a WhatsApp
 * account is PAIRED (session saved on disk) or PAIRING (handshake in flight).
 */

export type FleetUiStatus = 'ONLINE' | 'PAIRED' | 'PAIRING' | 'OFFLINE';

export interface PairedStatusHint {
  label: string;
  actionLabel: 'Reconnect' | 'Pair' | null;
  canReconnectWithoutScan: boolean;
}

export function getPairedStatusHint(status: FleetUiStatus): PairedStatusHint {
  switch (status) {
    case 'ONLINE':
      return {
        label: 'Connected and ready',
        actionLabel: null,
        canReconnectWithoutScan: false,
      };
    case 'PAIRED':
      return {
        label: 'Session saved on disk — click Reconnect to bring online',
        actionLabel: 'Reconnect',
        canReconnectWithoutScan: true,
      };
    case 'PAIRING':
      return {
        label: 'Finalizing WhatsApp Web handshake...',
        actionLabel: null,
        canReconnectWithoutScan: false,
      };
    case 'OFFLINE':
      return {
        label: 'No saved session — pair device to connect',
        actionLabel: 'Pair',
        canReconnectWithoutScan: false,
      };
  }
}
