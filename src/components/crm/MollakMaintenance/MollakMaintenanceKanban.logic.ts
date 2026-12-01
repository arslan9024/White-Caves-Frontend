export type MollakStage =
  'NOC_REQUESTED' | 'VENDOR_QUOTE' | 'LANDLORD_APPROVAL' | 'GATE_PASS_ISSUED';

export interface MollakTicket {
  id: string;
  cluster: string;
  type: 'Move-In NOC' | 'Move-Out NOC' | 'Maintenance';
  stage: MollakStage;
  quoteAed?: number;
}

export const MOLLAK_STAGES: MollakStage[] = [
  'NOC_REQUESTED',
  'VENDOR_QUOTE',
  'LANDLORD_APPROVAL',
  'GATE_PASS_ISSUED',
];
