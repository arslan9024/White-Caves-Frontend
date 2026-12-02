/**
 * Typed contract fixtures for DH2 Part 1 & Part 6 WhatsApp campaign execution
 * and Playwright E2E verification.
 */

export interface Dh2CampaignTarget {
  readonly id: string;
  readonly name: string;
  readonly phone: string;
  readonly jid: string | null;
  readonly community: 'DAMAC_HILLS_2';
  readonly part: 'PART_1' | 'PART_6';
  readonly cluster: string;
  readonly unitType: 'TOWNHOUSE' | 'VILLA';
}

export interface Dh2CampaignExecutionRequest {
  readonly campaignId: string;
  readonly community: 'DAMAC_HILLS_2';
  readonly parts: readonly ('PART_1' | 'PART_6')[];
  readonly dryRun: boolean;
  readonly maxBatchSize: number;
}

export interface Dh2CampaignExecutionResult {
  readonly campaignId: string;
  readonly dryRun: boolean;
  readonly totalTargets: number;
  readonly dispatched: number;
  readonly skippedInvalidJid: number;
  readonly circuitBreakerTripped: boolean;
  readonly outboxRecoveredCount: number;
}

export const DH2_PART1_PART6_FIXTURE_TARGETS: readonly Dh2CampaignTarget[] = [
  {
    id: 'dh2-p1-001',
    name: 'Amira Al Mansoori',
    phone: '+971501112233',
    jid: '971501112233@s.whatsapp.net',
    community: 'DAMAC_HILLS_2',
    part: 'PART_1',
    cluster: 'Albizia',
    unitType: 'TOWNHOUSE',
  },
  {
    id: 'dh2-p6-001',
    name: 'Tariq Al Hashimi',
    phone: '+971529998877',
    jid: '971529998877@s.whatsapp.net',
    community: 'DAMAC_HILLS_2',
    part: 'PART_6',
    cluster: 'Vardon',
    unitType: 'VILLA',
  },
  {
    id: 'dh2-p6-invalid',
    name: 'Invalid JID Contact',
    phone: 'invalid-phone',
    jid: null,
    community: 'DAMAC_HILLS_2',
    part: 'PART_6',
    cluster: 'Vardon',
    unitType: 'TOWNHOUSE',
  },
] as const;

export const DH2_DRY_RUN_REQUEST_FIXTURE: Dh2CampaignExecutionRequest = {
  campaignId: 'dh2-part1-part6-q4',
  community: 'DAMAC_HILLS_2',
  parts: ['PART_1', 'PART_6'],
  dryRun: true,
  maxBatchSize: 50,
};
