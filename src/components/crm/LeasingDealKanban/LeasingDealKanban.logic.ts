export type DealStage = 'QUALIFIED' | 'VIEWING' | 'OFFER' | 'DLD_EJARI';

export interface LeasingDealCard {
  id: string;
  tenantName: string;
  cluster: string;
  stage: DealStage;
  commissionAed: number;
  hoursInStage: number;
}

export const STAGE_WIP_LIMITS: Record<DealStage, number> = {
  QUALIFIED: 10,
  VIEWING: 8,
  OFFER: 6,
  DLD_EJARI: 5,
};

export function isDealStalled(hoursInStage: number): boolean {
  return hoursInStage > 48;
}

export function sumStageCommissionAed(deals: LeasingDealCard[], stage: DealStage): number {
  return deals.filter(d => d.stage === stage).reduce((sum, d) => sum + d.commissionAed, 0);
}
