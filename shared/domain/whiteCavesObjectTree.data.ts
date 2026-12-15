/**
 * @file shared/domain/whiteCavesObjectTree.data.ts
 * @description Complete Object-Only Tree Registry discovered across White Caves Real Estate LLC.
 *              (Actions are excluded from this tree and reserved strictly for FIFO Queues).
 * @compliance AEG-042 (< 350 lines), AEG-043-P (Privacy Masking)
 */

// Short key dictionary to prevent repeating long property names
export const TREE_KEYS = {
  n: 'objectName',
  c: 'category',
  s: 'sourceRepoOrModule',
  k: 'children',
} as const;

export const WHITE_CAVES_OBJECT_TREE = {
  n: 'WhiteCaves',
  c: 'ROOT_COMPANY',
  s: 'DET 1388443 | RERA ORN 44483',
  k: [
    // =========================================================================
    // 1. SHARED SHELL & CORE BLUEPRINT (Inherited by Both Towers)
    // =========================================================================
    {
      n: 'CorporateShell',
      c: 'BLUEPRINT_SHELL',
      s: 'shared/domain/whiteCavesTree.oop.ts',
      k: [
        {
          n: 'BuildingFloor',
          c: 'STRUCTURAL',
          s: 'Floors 1-12 Core Departments + Floor 13 Executive Office',
          k: [],
        },
        {
          n: 'Department',
          c: 'ORGANIZATIONAL',
          s: '12 Core Departments (1-12-108 Bhakti Matrix)',
          k: [],
        },
        {
          n: 'UserRole',
          c: 'SECURITY_RBAC',
          s: 'ADMIN | EMPLOYEE | TEAM_LEADER | HUNTER | CLIENT',
          k: [],
        },
        {
          n: 'JobRole',
          c: 'ORGANIZATIONAL',
          s: 'Tier 0 (MD/Zoe) -> Tier 1 (Director) -> Tier 2 (Mgr) -> Tier 3 (Asst) -> Tier 4 (Supervisor)',
          k: [],
        },
        {
          n: 'JobDuty',
          c: 'ORGANIZATIONAL',
          s: 'Standardized RUP Responsibility Specs',
          k: [],
        },
      ],
    },

    // =========================================================================
    // 2. TWIN TOWER A: THE HUB (Human Employees Only)
    // =========================================================================
    {
      n: 'TheHub',
      c: 'HUMAN_TOWER',
      s: '13-Floor Human Headquarters',
      k: [
        {
          n: 'HumanEmployee',
          c: 'WORKFORCE_HUMAN',
          s: 'Any Gender | RERA Brokers, Directors, Managers, Support Staff',
          k: [
            { n: 'ReraBrokerCard', c: 'CREDENTIAL', s: 'BRN Registration & Validity', k: [] },
            { n: 'FloorDeskSeat', c: 'FACILITY', s: 'Floor 1-13 Seat Allocation', k: [] },
          ],
        },
      ],
    },

    // =========================================================================
    // 3. TWIN TOWER B: AICC-SANCTUM (Zoe + Female AI Personas Only)
    // =========================================================================
    {
      n: 'AICCSanctum',
      c: 'AI_TOWER',
      s: 'src/aicc-sanctum/council | /dashboard/aiams (235-Node Mesh)',
      k: [
        {
          n: 'ExecutiveCouncilNode',
          c: 'WORKFORCE_AI',
          s: '7 Sovereign Council Nodes (Led by Zoe & Aurora)',
          k: [],
        },
        {
          n: 'EngineeringNode',
          c: 'WORKFORCE_AI',
          s: '108 Track 1 Engineering Nodes (12x9)',
          k: [],
        },
        {
          n: 'BusinessAssistantAI',
          c: 'WORKFORCE_AI',
          s: '120 Track 2 Female-Named AI Personas (Dina, Yamina, Nina, Linda, Diana)',
          k: [],
        },
        {
          n: 'WhatsAppSession',
          c: 'COMMS_NODE',
          s: '.wwebjs_auth_backups | Socket.io Fleet',
          k: [],
        },
      ],
    },

    // =========================================================================
    // 4. REAL ESTATE INVENTORY & HUNTER NETWORK
    // =========================================================================
    {
      n: 'PropertyPortfolio',
      c: 'REAL_ESTATE_CORE',
      s: 'akoyaPmsCodec.fp.ts | DAMAC Hills 2 & Dubai Communities',
      k: [
        { n: 'CommunityCluster', c: 'GEOGRAPHY', s: 'Cluster Name & Cluster Number', k: [] },
        {
          n: 'PropertyUnit',
          c: 'ASSET',
          s: 'Villa / Townhouse / Apartment (AEG-043-P Masked)',
          k: [
            {
              n: 'MaskedPrivateSpecs',
              c: 'PRIVACY_VAULT',
              s: 'doorNumber, plotNumber, sdNumber, municipalityNo, dewaPremiseNo',
              k: [],
            },
            {
              n: 'PortalListingFeed',
              c: 'SYNDICATION',
              s: 'portalXmlFeed.fp.ts (Property Finder / Bayut)',
              k: [],
            },
          ],
        },
        {
          n: 'HunterProfile',
          c: 'EXTERNAL_SCOUT',
          s: 'whitecaves.com | External Inventory Scouts',
          k: [
            {
              n: 'HunterVerificationSubmission',
              c: 'EVIDENCE',
              s: 'DEWA, Unit, Cluster Proof',
              k: [],
            },
            {
              n: 'HunterXPWallet',
              c: 'REWARD',
              s: 'XP Points & Progressive Owner-Contact Unlock Tier',
              k: [],
            },
          ],
        },
      ],
    },

    // =========================================================================
    // 5. CRM LEADS & VERIFIED CLIENTS
    // =========================================================================
    {
      n: 'LeadVault',
      c: 'CRM_PIPELINE',
      s: 'leadDeduplicator.fp.ts | Prisma Lead Schema',
      k: [
        {
          n: 'LeadRecord',
          c: 'PROSPECT',
          s: 'Categories: TENANT | LANDLORD | BUYER | SELLER | OTHER',
          k: [
            { n: 'CampaignTag', c: 'MARKETING', s: 'DH2 / The Valley Campaign Attribution', k: [] },
            { n: 'ClawbackTimer', c: 'SLA_STATE', s: '120-Minute Idle Ownership Window', k: [] },
          ],
        },
      ],
    },
    {
      n: 'ClientVault',
      c: 'CRM_KYC',
      s: 'amlCompliance.service.ts | Verified Counterparties',
      k: [
        { n: 'TenantClient', c: 'COUNTERPARTY', s: 'Verified Lessee', k: [] },
        {
          n: 'LandlordClient',
          c: 'COUNTERPARTY',
          s: 'Verified Property Owner (Masked Mobile)',
          k: [],
        },
        { n: 'BuyerClient', c: 'COUNTERPARTY', s: 'Verified Purchaser', k: [] },
        { n: 'SellerClient', c: 'COUNTERPARTY', s: 'Verified Vendor', k: [] },
        {
          n: 'KYCDocumentBundle',
          c: 'IDENTITY',
          s: 'Emirates ID, Passport, Title Deed, POA',
          k: [],
        },
      ],
    },

    // =========================================================================
    // 6. DEALS, VIEWINGS, CONTRACTS & FINANCE
    // =========================================================================
    {
      n: 'DealPipeline',
      c: 'TRANSACTIONS',
      s: 'White-Caves-Server | Buy/Sell & Leasing Management',
      k: [
        {
          n: 'ViewingAppointment',
          c: 'SCHEDULE_ENTITY',
          s: '/book-viewing | Property Inspection Slot',
          k: [],
        },
        {
          n: 'LeaseDeal',
          c: 'CONTRACT_ENTITY',
          s: 'Residential/Commercial Tenancy',
          k: [
            { n: 'EjariCertificate', c: 'GOV_RECORD', s: 'DLD Tenancy Registration', k: [] },
            {
              n: 'PDCChequeLedger',
              c: 'FINANCE',
              s: 'pdcLedger.service.ts (Post-Dated Cheques)',
              k: [],
            },
          ],
        },
        {
          n: 'SalesDeal',
          c: 'CONTRACT_ENTITY',
          s: 'Off-Plan & Secondary Market Sale',
          k: [
            {
              n: 'DLDFormDocument',
              c: 'GOV_RECORD',
              s: 'dldPdfOverlay.service.ts (Form A, B, F, I)',
              k: [],
            },
          ],
        },
        { n: 'VatInvoice', c: 'ACCOUNTING', s: 'vatInvoice.fp.ts (FTA 5% VAT)', k: [] },
        {
          n: 'CommissionSplitLedger',
          c: 'ACCOUNTING',
          s: 'Agency, Agent, Referral & Hunter Payout Shares',
          k: [],
        },
      ],
    },

    // =========================================================================
    // 7. RUP TASKS & AEGIS GOVERNANCE
    // =========================================================================
    {
      n: 'TaskGraph',
      c: 'EXECUTION_STATE',
      s: 'RUP Atomic Tasks (WC-KYC-*, WC-INV-*, WC-LEASE-*, WC-FIN-*)',
      k: [
        { n: 'AtomicTask', c: 'WORK_UNIT', s: 'Single Measurable Deliverable', k: [] },
        { n: 'SupervisorRollupNode', c: 'AGGREGATION', s: '9-to-1 Bhakti Status Roll-Up', k: [] },
      ],
    },
    {
      n: 'AegisGovernance',
      c: 'SYSTEM_KERNEL',
      s: 'Aegis-Sterling | AEG-001..AEG-046 & TURING-LAW-000',
      k: [
        { n: 'StatutoryRule', c: 'POLICY', s: 'AEG-001 through AEG-046 + TURING-LAW-000', k: [] },
        {
          n: 'SignatureAuditRecord',
          c: 'SECURITY',
          s: 'signatureAudit.service.ts (OTP & Timestamp)',
          k: [],
        },
        {
          n: 'TokenGovernorBudget',
          c: 'RESOURCE',
          s: 'tokenGovernor.service.ts (AI Cost Circuit Breaker)',
          k: [],
        },
        { n: 'MorningBriefingSnapshot', c: 'TELEMETRY', s: 'morningBriefing.scheduler.ts', k: [] },
      ],
    },
  ],
};

// Flatten all discovered objects into an indexed list for quick verification
export function listAllDiscoveredObjects(
  node = WHITE_CAVES_OBJECT_TREE,
  path = 'WhiteCaves'
): Array<{ index: number; objectName: string; category: string; treePath: string }> {
  const result: Array<{ index: number; objectName: string; category: string; treePath: string }> =
    [];
  const walk = (curr: typeof node, currPath: string): void => {
    result.push({
      index: result.length + 1,
      objectName: curr.n,
      category: curr.c,
      treePath: currPath,
    });
    for (const child of curr.k) {
      walk(child as typeof node, `${currPath} -> ${child.n}`);
    }
  };
  walk(node, path);
  return result;
}
