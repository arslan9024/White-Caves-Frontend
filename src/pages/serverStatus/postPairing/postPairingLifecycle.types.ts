export type PostPairingLifecycleStatus =
  'NEEDS_PAIRING' | 'PAIRING' | 'CONNECTED' | 'READY' | 'DISCONNECTED' | 'UNDER_REVIEW';

export interface PostPairingFleetEvent {
  readonly phoneDigits?: string;
  readonly sessionId?: string;
  readonly maskedPhone?: string;
  readonly status?: string;
  readonly stage?: string;
  readonly deviceLinked?: boolean;
  readonly threeWayVerified?: boolean;
  readonly updatedAt?: string;
}

export interface PostPairingLifecycleState {
  readonly status: PostPairingLifecycleStatus;
  readonly deviceLinked: boolean;
  readonly threeWayVerified: boolean;
  readonly rateLimited429: boolean;
  readonly retryAfterSeconds: number | null;
  readonly errorMessage: string | null;
  readonly updatedAt: string | null;
}
