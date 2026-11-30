/**
 * Deal State Machine (Stateful OOP)
 * Stateful lifecycle orchestrator for Dubai Real Estate leasing deals.
 * Transition: NEW -> VIEWING -> OFFER -> EJARI -> CLOSED
 */

export type DealStatus = 'NEW' | 'VIEWING' | 'OFFER' | 'EJARI' | 'CLOSED' | 'CANCELLED';

export interface DealTransitionEvent {
  dealId: string;
  fromStatus: DealStatus;
  toStatus: DealStatus;
  timestamp: number;
  triggeredBy: string;
  metadata?: Record<string, unknown>;
}

export class DealStateMachine {
  private dealId: string;
  private currentStatus: DealStatus;
  private history: DealTransitionEvent[] = [];

  private static readonly VALID_TRANSITIONS: Record<DealStatus, DealStatus[]> = {
    NEW: ['VIEWING', 'CANCELLED'],
    VIEWING: ['OFFER', 'CANCELLED', 'VIEWING'],
    OFFER: ['EJARI', 'VIEWING', 'CANCELLED'],
    EJARI: ['CLOSED', 'CANCELLED'],
    CLOSED: [], // Terminal completed state
    CANCELLED: ['NEW'], // Can be reopened
  };

  constructor(dealId: string, initialStatus: DealStatus = 'NEW') {
    this.dealId = dealId;
    this.currentStatus = initialStatus;
  }

  public getStatus(): DealStatus {
    return this.currentStatus;
  }

  public getDealId(): string {
    return this.dealId;
  }

  public getHistory(): ReadonlyArray<DealTransitionEvent> {
    return [...this.history];
  }

  public canTransitionTo(nextStatus: DealStatus): boolean {
    const allowed = DealStateMachine.VALID_TRANSITIONS[this.currentStatus];
    return allowed ? allowed.includes(nextStatus) : false;
  }

  public transitionTo(
    nextStatus: DealStatus,
    triggeredBy: string,
    metadata?: Record<string, unknown>
  ): { success: boolean; error?: string } {
    if (!this.canTransitionTo(nextStatus)) {
      return {
        success: false,
        error: `Invalid transition from ${this.currentStatus} to ${nextStatus}`,
      };
    }

    const event: DealTransitionEvent = {
      dealId: this.dealId,
      fromStatus: this.currentStatus,
      toStatus: nextStatus,
      timestamp: Date.now(),
      triggeredBy,
      metadata,
    };

    this.currentStatus = nextStatus;
    this.history.push(event);
    return { success: true };
  }
}
