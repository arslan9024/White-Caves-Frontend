/**
 * @file shared/domain/whiteCavesSharedDagTree.ts
 * @description Updated 41-Object Shared DAG Tree for /server-status/objects (JobDuty folded into Tasks & QueuedActions)
 * @compliance AEG-042 (< 350 lines), AEG-043-P (Privacy Masking), AEG-046 (Hybrid OOP/FP)
 */

import { FLOOR_6_SUPERVISORS } from '../contracts/salesActivity.constants';

export type NodeType =
  | 'ROOT'
  | 'TOWER_BRANCH'
  | 'SHARED_SHELL'
  | 'SHARED_CORE'
  | 'SHARED_DEPT'
  | 'WORKFORCE_LEAF'
  | 'OPERATIONAL_LEAF';

export interface WhiteCavesGraphNode {
  readonly i: string;
  readonly l: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  readonly n: string;
  readonly t: NodeType;
  readonly s: boolean;
  readonly p: readonly string[];
  readonly c: readonly string[];
}

export const TWELVE_SHARED_DEPARTMENTS = [
  { id: 'DEPT_01', floor: 1, name: 'Customer Experience, Concierge & Hospitality' },
  { id: 'DEPT_02', floor: 2, name: 'Marketing, Branding & Digital Acquisition' },
  { id: 'DEPT_03', floor: 3, name: 'Human Resources, Performance & Recruiting' },
  { id: 'DEPT_04', floor: 4, name: 'Property Management & Tenant Relations' },
  { id: 'DEPT_05', floor: 5, name: 'IT, Software Engineering & AI Systems' },
  {
    id: 'DEPT_06',
    floor: 6,
    name: 'Sales (Leasing & Buying/Selling: Off-Plan Primary | Secondary Resale)',
  },
  { id: 'DEPT_07', floor: 7, name: 'Property Inventory & Hunter Network' },
  { id: 'DEPT_08', floor: 8, name: 'Corporate Services & Administration' },
  { id: 'DEPT_09', floor: 9, name: 'Research, Analytics & Market Intelligence' },
  { id: 'DEPT_10', floor: 10, name: 'Accounting, Finance & Tax' },
  { id: 'DEPT_11', floor: 11, name: 'Legal, Compliance & Audit' },
  { id: 'DEPT_12', floor: 12, name: 'Executive, Governance & Strategy' },
] as const;

export const FLOOR_6_SALES_ACTIVITY_SPLIT = {
  leasing: FLOOR_6_SUPERVISORS.LEASING,
  offPlanPrimary: FLOOR_6_SUPERVISORS.OFF_PLAN_PRIMARY,
  secondaryResale: FLOOR_6_SUPERVISORS.SECONDARY_RESALE,
} as const;

export function buildWhiteCavesSharedGraph(): WhiteCavesGraphNode[] {
  const deptIds = TWELVE_SHARED_DEPARTMENTS.map(d => d.id);

  const coreNodes: WhiteCavesGraphNode[] = [
    {
      i: 'WHITE_CAVES',
      l: 0,
      n: 'WhiteCaves | Founder & MD: Arslan Malik (DET 1388443 | RERA 44483)',
      t: 'ROOT',
      s: false,
      p: [],
      c: ['THE_HUB', 'AICC_SANCTUM'],
    },
    {
      i: 'THE_HUB',
      l: 1,
      n: 'TheHub (13-Floor Human HQ | Command: MD Arslan Malik - Floor 13)',
      t: 'TOWER_BRANCH',
      s: false,
      p: ['WHITE_CAVES'],
      c: ['FLOOR_13_MD_OFFICE', 'CORPORATE_SHELL', 'LEAF_HUMAN_STAFF'],
    },
    {
      i: 'AICC_SANCTUM',
      l: 1,
      n: 'AICCSanctum (AI Tower | In-Charge: Zoe -> Reports to MD)',
      t: 'TOWER_BRANCH',
      s: false,
      p: ['WHITE_CAVES'],
      c: ['CORPORATE_SHELL', 'LEAF_AI_STAFF'],
    },
    {
      i: 'FLOOR_13_MD_OFFICE',
      l: 2,
      n: 'Floor 13: Managing Director Executive Office (Arslan Malik)',
      t: 'WORKFORCE_LEAF',
      s: false,
      p: ['THE_HUB'],
      c: [],
    },
    {
      i: 'CORPORATE_SHELL',
      l: 2,
      n: 'CorporateShell (Shared 13-Floor Blueprint)',
      t: 'SHARED_SHELL',
      s: true,
      p: ['THE_HUB', 'AICC_SANCTUM'],
      c: ['DEPARTMENTS_HUB', 'USER_ROLES', 'JOB_ROLES'],
    },
    {
      i: 'DEPARTMENTS_HUB',
      l: 3,
      n: 'Departments (12 Shared Core Departments)',
      t: 'SHARED_CORE',
      s: true,
      p: ['CORPORATE_SHELL'],
      c: deptIds,
    },
    {
      i: 'USER_ROLES',
      l: 3,
      n: 'UserRoles (RBAC: Admin, Employee, Hunter, Client)',
      t: 'SHARED_CORE',
      s: true,
      p: ['CORPORATE_SHELL'],
      c: [],
    },
    {
      i: 'JOB_ROLES',
      l: 3,
      n: 'JobRoles (Tiers 0-4 -> Binds to Tasks & Action Queues)',
      t: 'SHARED_CORE',
      s: true,
      p: ['CORPORATE_SHELL'],
      c: ['LEAF_OPERATIONAL_OBJECTS'],
    },
  ];

  const departmentNodes: WhiteCavesGraphNode[] = TWELVE_SHARED_DEPARTMENTS.map(dept => ({
    i: dept.id,
    l: 4,
    n: `F${String(dept.floor).padStart(2, '0')}: ${dept.name}`,
    t: 'SHARED_DEPT',
    s: true,
    p: ['DEPARTMENTS_HUB'],
    c: ['LEAF_HUMAN_STAFF', 'LEAF_AI_STAFF', 'LEAF_OPERATIONAL_OBJECTS'],
  }));

  const leafNodes: WhiteCavesGraphNode[] = [
    {
      i: 'LEAF_HUMAN_STAFF',
      l: 5,
      n: 'HumanEmployees (Any Gender | RERA Brokers & Staff)',
      t: 'WORKFORCE_LEAF',
      s: false,
      p: ['THE_HUB', ...deptIds],
      c: [],
    },
    {
      i: 'LEAF_AI_STAFF',
      l: 5,
      n: 'AIEmployees (Zoe + Female Personas: Dina, Yamina, Nina, Linda, Diana)',
      t: 'WORKFORCE_LEAF',
      s: false,
      p: ['AICC_SANCTUM', ...deptIds],
      c: [],
    },
    {
      i: 'LEAF_OPERATIONAL_OBJECTS',
      l: 5,
      n: 'Domain Objects & RUP Tasks (Tasks -> Properties -> Leads -> Clients -> Deals)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['JOB_ROLES', ...deptIds],
      c: [
        'OBJ_PROPERTY_PORTFOLIO',
        'OBJ_LEAD_VAULT',
        'OBJ_CLIENT_VAULT',
        'OBJ_DEAL_PIPELINE',
        'OBJ_TASK_GRAPH',
        'OBJ_AEGIS_GOVERNANCE',
      ],
    },
    // L6: Domain Object Groups
    {
      i: 'OBJ_PROPERTY_PORTFOLIO',
      l: 6,
      n: 'PropertyPortfolio (DAMAC Hills 2 & Dubai Communities)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['LEAF_OPERATIONAL_OBJECTS'],
      c: ['OBJ_PROPERTY_UNIT', 'OBJ_HUNTER_PROFILE'],
    },
    {
      i: 'OBJ_LEAD_VAULT',
      l: 6,
      n: 'LeadVault (TENANT | LANDLORD | BUYER | SELLER)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['LEAF_OPERATIONAL_OBJECTS'],
      c: ['OBJ_CLAWBACK_TIMER'],
    },
    {
      i: 'OBJ_CLIENT_VAULT',
      l: 6,
      n: 'ClientVault (AML/KYC Verified Counterparties)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['LEAF_OPERATIONAL_OBJECTS'],
      c: ['OBJ_KYC_BUNDLE'],
    },
    {
      i: 'OBJ_DEAL_PIPELINE',
      l: 6,
      n: 'DealPipeline (Viewings, Leases, Sales & Finance)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['LEAF_OPERATIONAL_OBJECTS'],
      c: ['OBJ_LEASE_DEAL', 'OBJ_SALES_DEAL', 'OBJ_VAT_INVOICE'],
    },
    {
      i: 'OBJ_TASK_GRAPH',
      l: 6,
      n: 'TaskGraph (RUP Atomic Tasks & 9-to-1 Rollup)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['LEAF_OPERATIONAL_OBJECTS'],
      c: [],
    },
    {
      i: 'OBJ_AEGIS_GOVERNANCE',
      l: 6,
      n: 'AegisGovernance (AEG-001..057, TokenGovernor, Audit)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['LEAF_OPERATIONAL_OBJECTS'],
      c: [],
    },
    // L7: Key Leaf Entities
    {
      i: 'OBJ_PROPERTY_UNIT',
      l: 7,
      n: 'PropertyUnit (AEG-043-P Masked Specs & Portal XML)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_PROPERTY_PORTFOLIO'],
      c: [],
    },
    {
      i: 'OBJ_HUNTER_PROFILE',
      l: 7,
      n: 'HunterProfile (Verification & XP Wallet)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_PROPERTY_PORTFOLIO'],
      c: [],
    },
    {
      i: 'OBJ_CLAWBACK_TIMER',
      l: 7,
      n: 'ClawbackTimer (120-Min Idle Lead SLA)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_LEAD_VAULT'],
      c: [],
    },
    {
      i: 'OBJ_KYC_BUNDLE',
      l: 7,
      n: 'KYCDocumentBundle (Emirates ID, Passport, Title Deed)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_CLIENT_VAULT'],
      c: [],
    },
    {
      i: 'OBJ_LEASE_DEAL',
      l: 7,
      n: 'LeaseDeal (EjariCertificate & PDCChequeLedger)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_DEAL_PIPELINE'],
      c: [],
    },
    {
      i: 'OBJ_SALES_DEAL',
      l: 7,
      n: 'SalesDeal (Off-Plan Primary: SPA & Oqood | Secondary Resale: Form A, B, F & DLD Trustee)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_DEAL_PIPELINE'],
      c: [],
    },
    {
      i: 'OBJ_VAT_INVOICE',
      l: 7,
      n: 'VatInvoice & CommissionSplitLedger (FTA 5% VAT)',
      t: 'OPERATIONAL_LEAF',
      s: true,
      p: ['OBJ_DEAL_PIPELINE'],
      c: [],
    },
  ];

  return [...coreNodes, ...departmentNodes, ...leafNodes];
}
