/**
 * @file shared/domain/whiteCavesSalesObjectTree.data.ts
 * @description Extracted SalesDeal activity subtree (Off-Plan Primary vs. Secondary Resale)
 * @compliance AEG-042 (< 350 lines), TURING-ECOSYSTEM-SYNC-016
 */

export const SALES_DEAL_ACTIVITY_CHILDREN = [
  {
    n: 'OffPlanPrimaryDeal',
    c: 'SALES_ACTIVITY_OFF_PLAN',
    s: 'SUP-OP-06 Claire Sinclair | Developer SPA & Oqood Registration (Trustee Gate Bypassed)',
    k: [
      {
        n: 'DeveloperSPA',
        c: 'CONTRACT_ENTITY',
        s: 'Direct Developer Sale & Purchase Agreement',
        k: [],
      },
      {
        n: 'OqoodRegistration',
        c: 'GOV_RECORD',
        s: 'DLD Oqood Off-Plan Registration',
        k: [],
      },
    ],
  },
  {
    n: 'SecondaryResaleDeal',
    c: 'SALES_ACTIVITY_SECONDARY',
    s: 'SUP-SM-06 Victoria Sterling | DLD Registration Trustee Transfer (info@sealra.com)',
    k: [
      {
        n: 'DLDFormDocument',
        c: 'GOV_RECORD',
        s: 'dldPdfOverlay.service.ts (Form A, B, F, I)',
        k: [],
      },
      {
        n: 'ContractFMOU',
        c: 'CONTRACT_ENTITY',
        s: 'Activated Contract F (MOU) in Dubai REST',
        k: [],
      },
      {
        n: 'DeveloperNOC',
        c: 'CLEARANCE',
        s: 'Master Developer No Objection Certificate PDF',
        k: [],
      },
      {
        n: 'DldTrusteeChecklist',
        c: 'COMPLIANCE_GATE',
        s: '1–9 DLD Trustee Transfer Checklist Gate',
        k: [],
      },
      {
        n: 'TrusteeDispatchPacket',
        c: 'DISPATCH_PACKET',
        s: 'DLD Trustee Office Packet (info@sealra.com)',
        k: [],
      },
    ],
  },
] as const;
