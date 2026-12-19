/**
 * leasingPipeline.types.ts — White-Caves-Frontend CRM Leasing Pipeline Types (AEG-042)
 *
 * Synchronized with White-Caves-Server/server/services/leasing/leasingPipeline.types.ts.
 */

export type BusinessActivityType = 'BUY_SELL_OFF_PLAN' | 'BUY_SELL_SECONDARY' | 'LEASING';

export type LeasingStageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface LeasingStageDefinition {
  stage: LeasingStageId;
  name: string;
  departmentOwner: string;
  supervisorActor: string;
  mandatoryGate: string;
  ontologyObjects: readonly string[];
}
