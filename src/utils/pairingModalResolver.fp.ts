// ============================================================================
// FILE: src/utils/pairingModalResolver.fp.ts
// AEGIS V6.0 | Pure FP 3-View Pairing Modal Resolver (< 350 lines | AEG-042, AEG-046)
// ============================================================================

export type PairingModalView = 'ONBOARDING' | 'RECOVERY' | 'HEALTH';

export type OnboardingAction = 'GENERATE_PAIRING_CODE' | 'SWITCH_TO_QR' | 'REFRESH_CODE';
export type RecoveryAction = 'RESUME_SESSION' | 'FORCE_REPAIR';
export type HealthAction = 'PING_HEALTH' | 'DISCONNECT_SESSION' | 'REPAIR_DEVICE';
export type RecommendedViewAction = OnboardingAction | RecoveryAction | HealthAction;

export type ModalFooterAction = 'CANCEL_ABORT' | 'CONFIRM_SYNC' | 'REJECT_UNLINK' | 'CLOSE';

export interface SimPairingInput {
  readonly status?: string | null;
  readonly lastHeartbeatAt?: string | number | null;
  readonly sessionExists?: boolean;
  readonly deviceLinked?: boolean;
}

export interface ResolvedPairingModalState {
  readonly view: PairingModalView;
  readonly heartbeatAgeMs: number | null;
  readonly recommendedActions: readonly RecommendedViewAction[];
}

const HEARTBEAT_STALE_MS = 60_000;
const IN_FLIGHT_STAGES = new Set([
  'INITIALIZING',
  'PAIRING',
  'AUTHENTICATED',
  'SYNCING',
  'PREPARING',
  'CLEANING_LOCKS',
  'CLEANING_AUTH',
  'LAUNCHING_BROWSER',
  'LOADING_WA_WEB',
  'HANDSHAKE_INIT',
  'REQUESTING_CODE',
  'CODE_READY',
  'QR_READY',
  'AUTHENTICATED_SYNCING',
]);

export function computeSimHeartbeatAgeMs(
  lastHeartbeatAt: string | number | null | undefined,
  nowMs: number = Date.now()
): number | null {
  if (lastHeartbeatAt === null || lastHeartbeatAt === undefined) return null;
  const ts = typeof lastHeartbeatAt === 'number' ? lastHeartbeatAt : Date.parse(lastHeartbeatAt);
  if (Number.isNaN(ts)) return null;
  return Math.max(0, nowMs - ts);
}

export function resolvePairingModalState(
  sim: SimPairingInput,
  nowMs: number = Date.now()
): ResolvedPairingModalState {
  const status = String(sim.status ?? 'NEEDS_PAIRING').toUpperCase();
  const sessionExists = sim.sessionExists ?? Boolean(sim.deviceLinked);
  const heartbeatAgeMs = computeSimHeartbeatAgeMs(sim.lastHeartbeatAt, nowMs);

  if (status === 'NEEDS_PAIRING' || status === 'LOGGED_OUT' || !sessionExists) {
    return {
      view: 'ONBOARDING',
      heartbeatAgeMs,
      recommendedActions: ['GENERATE_PAIRING_CODE', 'SWITCH_TO_QR', 'REFRESH_CODE'],
    };
  }

  if (
    status === 'DISCONNECTED' ||
    status === 'TIMEOUT' ||
    (sessionExists && heartbeatAgeMs !== null && heartbeatAgeMs > HEARTBEAT_STALE_MS)
  ) {
    return {
      view: 'RECOVERY',
      heartbeatAgeMs,
      recommendedActions: ['RESUME_SESSION', 'FORCE_REPAIR'],
    };
  }

  if (status === 'READY' || status === 'UNDER_REVIEW' || status === 'COOLDOWN') {
    return {
      view: 'HEALTH',
      heartbeatAgeMs,
      recommendedActions: ['PING_HEALTH', 'DISCONNECT_SESSION', 'REPAIR_DEVICE'],
    };
  }

  return {
    view: 'RECOVERY',
    heartbeatAgeMs,
    recommendedActions: ['RESUME_SESSION', 'FORCE_REPAIR'],
  };
}

export function isPairingStageInFlight(activeStage: string | null | undefined): boolean {
  if (!activeStage) return false;
  return IN_FLIGHT_STAGES.has(activeStage.toUpperCase());
}

export function resolveModalFooterActions(
  view: PairingModalView,
  activeStage: string | null | undefined,
  isCompleted: boolean
): readonly ModalFooterAction[] {
  if (isCompleted || activeStage?.toUpperCase() === 'READY') {
    return view === 'ONBOARDING' ? ['REJECT_UNLINK', 'CONFIRM_SYNC'] : ['CONFIRM_SYNC'];
  }

  if (isPairingStageInFlight(activeStage)) {
    return ['CANCEL_ABORT'];
  }

  return ['CLOSE'];
}
