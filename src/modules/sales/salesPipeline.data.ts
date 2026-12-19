/**
 * salesPipeline.data.ts — Canonical Off-Plan & Secondary Sales DMS/TMS Mapping (AEG-042)
 */

import type { SalesStageDefinition } from './salesPipeline.types';

export const SALES_PIPELINE_STAGES: readonly SalesStageDefinition[] = [
  {
    id: 'SALES-1',
    track: 'BUY_SELL_SECONDARY',
    name: 'Seller & Buyer Mandate (RERA Form A & Form B)',
    departmentOwner: 'Compliance & Legal Dept',
    supervisorActor: 'SUP-01-2-01-1',
    mandatoryGate: 'Title Deed Verified + Form A & Form B Signed',
    ontologyObjects: ['Property', 'Seller', 'Buyer'],
  },
  {
    id: 'SALES-2',
    track: 'BUY_SELL_SECONDARY',
    name: 'MOU Execution (RERA Form F) & 10% Security Deposit',
    departmentOwner: 'Secondary Sales Dept',
    supervisorActor: 'SUP-05-1-01-1',
    mandatoryGate: 'Form F Dual-Signed + 10% Deposit Cheque Held',
    ontologyObjects: ['Offer', 'Transaction'],
  },
  {
    id: 'SALES-3',
    track: 'BUY_SELL_SECONDARY',
    name: 'Developer NOC & DLD Trustee Title Transfer',
    departmentOwner: 'Conveyancing & Legal Dept',
    supervisorActor: 'SUP-01-2-02-1',
    mandatoryGate: 'Developer NOC + 4% DLD Fee + Trustee Transfer Receipt',
    ontologyObjects: ['Transaction', 'Property'],
  },
  {
    id: 'OFFPLAN-1',
    track: 'BUY_SELL_OFF_PLAN',
    name: 'Developer Escrow Verification & EOI Booking',
    departmentOwner: 'Off-Plan Sales Dept',
    supervisorActor: 'SUP-06-1-01-1',
    mandatoryGate: 'RERA Escrow Account Verified + Booking Deposit Cleared',
    ontologyObjects: ['Property', 'Buyer', 'Developer'],
  },
  {
    id: 'OFFPLAN-2',
    track: 'BUY_SELL_OFF_PLAN',
    name: 'SPA Execution & 4% Oqood Registration',
    departmentOwner: 'Off-Plan Sales Dept',
    supervisorActor: 'SUP-06-1-02-1',
    mandatoryGate: 'SPA Signed + Oqood Certificate Issued',
    ontologyObjects: ['Transaction', 'Property'],
  },
  {
    id: 'SALES-FIN',
    track: 'BOTH',
    name: 'FTA Sales Commission Invoice (2% + 5% VAT) & Settlement',
    departmentOwner: 'Finance & Accounts Dept',
    supervisorActor: 'SUP-04-1-02-1',
    mandatoryGate: 'FTA Tax Invoice + Company TRN + Commission Split Settled',
    ontologyObjects: ['Invoice', 'Commission', 'CommissionSplit'],
  },
] as const;
