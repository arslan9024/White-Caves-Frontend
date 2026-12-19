/**
 * salesPipeline.types.ts — White-Caves-Frontend Sales Pipeline Types (AEG-042)
 *
 * Business Activity #1: Buying & Selling (Off-Plan & Secondary Sales).
 */

export type SalesTrackType = 'BUY_SELL_OFF_PLAN' | 'BUY_SELL_SECONDARY';

export interface SalesStageDefinition {
  id: string;
  track: SalesTrackType | 'BOTH';
  name: string;
  departmentOwner: string;
  supervisorActor: string;
  mandatoryGate: string;
  ontologyObjects: readonly string[];
}
