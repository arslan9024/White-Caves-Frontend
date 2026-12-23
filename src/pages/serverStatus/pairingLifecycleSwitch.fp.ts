// src/pages/serverStatus/pairingLifecycleSwitch.fp.ts (< 350 lines | AEG-042)
import type { PairingStage } from '../../../shared/contracts/pairingStageMachine.fp';

export type PairingLifecyclePhase = 'PRE_PAIRING' | 'DURING_PAIRING' | 'POST_PAIRING';

export type LiveStatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger';

export interface PairingLifecycleLiveStatus {
  readonly lifecycle: PairingLifecyclePhase;
  readonly stage: string;
  readonly label: string;
  readonly liveStatus: string;
  readonly progressPct: number;
  readonly tone: LiveStatusTone;
  readonly isTerminal: boolean;
}

function assertNeverStage(x: never): never {
  throw new Error(`Unhandled PairingStage: ${String(x)}`);
}

/**
 * Exhaustive switch mapping every PairingStage (and Socket.IO alias) into
 * Pre-Pairing, During-Pairing, or Post-Pairing with live status & progress.
 */
export function resolvePairingStageLiveStatus(
  rawStage: string | null | undefined
): PairingLifecycleLiveStatus {
  const normalized = String(rawStage ?? 'IDLE')
    .trim()
    .toUpperCase();

  // Handle Socket.IO / backend event aliases outside the core PairingStage union
  switch (normalized) {
    case 'QR_READY':
    case 'QR_FALLBACK':
      return {
        lifecycle: 'DURING_PAIRING',
        stage: normalized,
        label: 'QR Ready',
        liveStatus: 'Scan the QR code with WhatsApp on your phone.',
        progressPct: 60,
        tone: 'info',
        isTerminal: false,
      };
    case 'AUTHENTICATED_SYNCING':
      return {
        lifecycle: 'POST_PAIRING',
        stage: normalized,
        label: 'Syncing Session',
        liveStatus: 'Device linked. Syncing WhatsApp session & chats...',
        progressPct: 85,
        tone: 'info',
        isTerminal: false,
      };
    case 'CONNECTED':
      return {
        lifecycle: 'POST_PAIRING',
        stage: normalized,
        label: 'Connected',
        liveStatus: 'WhatsApp SIM is connected and ready.',
        progressPct: 100,
        tone: 'success',
        isTerminal: true,
      };
    case 'ERROR':
      return {
        lifecycle: 'DURING_PAIRING',
        stage: normalized,
        label: 'Error',
        liveStatus: 'Pairing encountered an error. Please retry.',
        progressPct: 0,
        tone: 'danger',
        isTerminal: true,
      };
    default:
      break;
  }

  const stage = normalized as PairingStage;
  switch (stage) {
    // ── PRE-PAIRING ──────────────────────────────────────────────────────────
    case 'IDLE':
      return {
        lifecycle: 'PRE_PAIRING',
        stage,
        label: 'Idle',
        liveStatus: 'Waiting to start pairing handshake...',
        progressPct: 0,
        tone: 'neutral',
        isTerminal: false,
      };
    case 'NEEDS_PAIRING':
      return {
        lifecycle: 'PRE_PAIRING',
        stage,
        label: 'Needs Pairing',
        liveStatus: 'SIM requires device pairing before dispatch.',
        progressPct: 5,
        tone: 'warning',
        isTerminal: false,
      };
    case 'INITIALIZING':
      return {
        lifecycle: 'PRE_PAIRING',
        stage,
        label: 'Initializing',
        liveStatus: 'Preparing browser session & cleaning stale locks...',
        progressPct: 20,
        tone: 'info',
        isTerminal: false,
      };

    // ── DURING-PAIRING ───────────────────────────────────────────────────────
    case 'PAIRING':
      return {
        lifecycle: 'DURING_PAIRING',
        stage,
        label: 'Pairing',
        liveStatus: 'Requesting pairing handshake from WhatsApp Web...',
        progressPct: 40,
        tone: 'info',
        isTerminal: false,
      };
    case 'CODE_READY':
      return {
        lifecycle: 'DURING_PAIRING',
        stage,
        label: 'Code Ready',
        liveStatus: 'Enter the 8-digit pairing code in WhatsApp Linked Devices.',
        progressPct: 60,
        tone: 'info',
        isTerminal: false,
      };
    case 'COOLDOWN':
      return {
        lifecycle: 'DURING_PAIRING',
        stage,
        label: 'Cooldown',
        liveStatus: 'Rate limited by WhatsApp. Waiting for cooldown...',
        progressPct: 30,
        tone: 'warning',
        isTerminal: false,
      };
    case 'UNDER_REVIEW':
      return {
        lifecycle: 'DURING_PAIRING',
        stage,
        label: 'Under Review',
        liveStatus: 'Session flagged for review.',
        progressPct: 0,
        tone: 'danger',
        isTerminal: true,
      };
    case 'TIMEOUT':
      return {
        lifecycle: 'DURING_PAIRING',
        stage,
        label: 'Timed Out',
        liveStatus: 'Handshake timed out. Retry or purge cache.',
        progressPct: 0,
        tone: 'danger',
        isTerminal: true,
      };
    case 'FAILED':
      return {
        lifecycle: 'DURING_PAIRING',
        stage,
        label: 'Failed',
        liveStatus: 'Pairing failed. Check SIM status and retry.',
        progressPct: 0,
        tone: 'danger',
        isTerminal: true,
      };

    // ── POST-PAIRING ─────────────────────────────────────────────────────────
    case 'AUTHENTICATED':
      return {
        lifecycle: 'POST_PAIRING',
        stage,
        label: 'Authenticated',
        liveStatus: 'Phone authenticated! Finalizing session...',
        progressPct: 75,
        tone: 'info',
        isTerminal: false,
      };
    case 'SYNCING':
      return {
        lifecycle: 'POST_PAIRING',
        stage,
        label: 'Syncing',
        liveStatus: 'Syncing messages and saving vault snapshot...',
        progressPct: 90,
        tone: 'info',
        isTerminal: false,
      };
    case 'READY':
      return {
        lifecycle: 'POST_PAIRING',
        stage,
        label: 'Ready',
        liveStatus: 'SIM paired, synced, and ready for fleet dispatch.',
        progressPct: 100,
        tone: 'success',
        isTerminal: true,
      };
    case 'DISCONNECTED':
      return {
        lifecycle: 'POST_PAIRING',
        stage,
        label: 'Disconnected',
        liveStatus: 'Session disconnected. Reconnect or re-pair.',
        progressPct: 0,
        tone: 'warning',
        isTerminal: true,
      };
    default:
      return {
        lifecycle: 'DURING_PAIRING',
        stage: normalized,
        label: normalized,
        liveStatus: `Pairing stage: ${normalized}`,
        progressPct: 50,
        tone: 'info',
        isTerminal: false,
      };
  }
}
