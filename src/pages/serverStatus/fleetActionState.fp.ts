/**
 * fleetActionState.fp.ts — Pure FP mapper from SIM status to badge label and primary CTA.
 * AEG-042 (<350 lines) | AEG-046 (Pure FP helper)
 */

export type FleetSimStatus =
  'UNPAIRED' | 'LOGGED_OUT' | 'AUTH_FAILURE' | 'DISCONNECTED' | 'READY' | 'UNDER_REVIEW';

export type FleetPrimaryAction = 'Login' | 'Reconnect' | null;

export interface FleetActionState {
  badgeLabel: string;
  actionLabel: FleetPrimaryAction;
  openPairingModal: boolean;
  defaultPairingTab: 'code' | 'qr';
}

export function getFleetActionState(status: FleetSimStatus | string): FleetActionState {
  switch (status) {
    case 'UNPAIRED':
    case 'LOGGED_OUT':
    case 'AUTH_FAILURE':
      return {
        badgeLabel: status,
        actionLabel: 'Login',
        openPairingModal: true,
        defaultPairingTab: 'code',
      };
    case 'DISCONNECTED':
      return {
        badgeLabel: 'DISCONNECTED',
        actionLabel: 'Reconnect',
        openPairingModal: false,
        defaultPairingTab: 'code',
      };
    case 'READY':
      return {
        badgeLabel: 'READY',
        actionLabel: null,
        openPairingModal: false,
        defaultPairingTab: 'code',
      };
    case 'UNDER_REVIEW':
      return {
        badgeLabel: 'UNDER_REVIEW',
        actionLabel: null,
        openPairingModal: false,
        defaultPairingTab: 'code',
      };
    default:
      return {
        badgeLabel: String(status || 'DISCONNECTED'),
        actionLabel: 'Reconnect',
        openPairingModal: false,
        defaultPairingTab: 'code',
      };
  }
}
