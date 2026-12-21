export interface ZoeFloorWorkflowDef {
  readonly departmentCode: string;
  readonly floor: number;
  readonly slug: string;
  readonly revenueAction: string;
  readonly slaMinutes: number;
  readonly deliverables: readonly string[];
}

export const ZOE_FLOOR_WORKFLOWS: Readonly<Record<string, ZoeFloorWorkflowDef>> = Object.freeze({
  'DEPT-01': {
    departmentCode: 'DEPT-01',
    floor: 1,
    slug: 'dept-01-luxury-sales',
    revenueAction: 'CONCIERGE_VIP_MATCHING',
    slaMinutes: 15,
    deliverables: ['VIP Buyer Dossier', 'Private Viewing Brief'],
  },
  'DEPT-02': {
    departmentCode: 'DEPT-02',
    floor: 2,
    slug: 'dept-02-strategic-offplan',
    revenueAction: 'ACQUIRE_OFFPLAN_DEMAND',
    slaMinutes: 15,
    deliverables: ['Off-Plan Launch Funnel', 'ROAS Attribution Feed'],
  },
  'DEPT-03': {
    departmentCode: 'DEPT-03',
    floor: 3,
    slug: 'dept-03-commercial-investment',
    revenueAction: 'SCALE_TALENT_PERFORMANCE',
    slaMinutes: 15,
    deliverables: ['Broker Quota Scorecard', 'RERA Readiness Gate'],
  },
  'DEPT-04': {
    departmentCode: 'DEPT-04',
    floor: 4,
    slug: 'dept-04-residential-leasing',
    revenueAction: 'OPERATE_DIGITAL_INFRASTRUCTURE',
    slaMinutes: 15,
    deliverables: ['Portal Sync Health', 'Ejari Pipeline Telemetry'],
  },
  'DEPT-05': {
    departmentCode: 'DEPT-05',
    floor: 5,
    slug: 'dept-05-asset-facilities',
    revenueAction: 'CLOSE_REVENUE_TRANSACTIONS',
    slaMinutes: 15,
    deliverables: ['Form F / MOU Checklist', 'Commission Closing Pack'],
  },
  'DEPT-06': {
    departmentCode: 'DEPT-06',
    floor: 6,
    slug: 'dept-06-revenue-finance',
    revenueAction: 'OPTIMIZE_PORTFOLIO_YIELD',
    slaMinutes: 15,
    deliverables: ['Unit Availability Matrix', 'Landlord Yield Statement'],
  },
  'DEPT-07': {
    departmentCode: 'DEPT-07',
    floor: 7,
    slug: 'dept-07-performance-marketing',
    revenueAction: 'EXPAND_CAPITAL_ALLIANCES',
    slaMinutes: 15,
    deliverables: ['Developer Allocation Brief', 'Institutional Deal Room'],
  },
  'DEPT-08': {
    departmentCode: 'DEPT-08',
    floor: 8,
    slug: 'dept-08-client-experience',
    revenueAction: 'AMPLIFY_MARKET_PRESENCE',
    slaMinutes: 15,
    deliverables: ['Executive PR Brief', 'Brand Voice Audit'],
  },
  'DEPT-09': {
    departmentCode: 'DEPT-09',
    floor: 9,
    slug: 'dept-09-corporate-governance',
    revenueAction: 'DELIVER_MARKET_INTELLIGENCE',
    slaMinutes: 15,
    deliverables: ['DLD/Ejari Trend Brief', 'CMA Valuation Pack'],
  },
  'DEPT-10': {
    departmentCode: 'DEPT-10',
    floor: 10,
    slug: 'dept-10-rera-compliance',
    revenueAction: 'GOVERN_REVENUE_AND_TAX',
    slaMinutes: 15,
    deliverables: ['5% VAT + 9% CT Reserve', 'Escrow Payout Ledger'],
  },
  'DEPT-11': {
    departmentCode: 'DEPT-11',
    floor: 11,
    slug: 'dept-11-conveyancing-transactions',
    revenueAction: 'ENFORCE_STATUTORY_COMPLIANCE',
    slaMinutes: 15,
    deliverables: ['AML/KYC Screening', 'NOC/Trustee Audit Trail'],
  },
  'DEPT-12': {
    departmentCode: 'DEPT-12',
    floor: 12,
    slug: 'dept-12-market-intelligence',
    revenueAction: 'ORCHESTRATE_EXECUTIVE_STRATEGY',
    slaMinutes: 15,
    deliverables: ['12-Floor Telemetry Rollup', 'Quarterly OKR Scorecard'],
  },
});
