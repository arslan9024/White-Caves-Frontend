/**
 * lindaChatFilters.formula.ts — Pure FP Filter and Cluster Predicates for Linda WhatsApp CRM
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042).
 */
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';

export type LindaQuickPill = 'all' | 'hot_leads' | 'replied' | 'stage_2_closers' | 'tenanted_dnd' | 'landlords' | 'campaign' | 'direct' | 'groups';

export const DH2_CANONICAL_CLUSTERS = [
  'ALL',
  'Vardon',
  'Camelia',
  'Albizia',
  'Pacifica',
  'Amazonia',
  'Claret',
  'Avencia',
  'Coursetia',
  'Fiora',
  'Janusia',
  'Sycamore',
  'Zinnia',
] as const;

export type Dh2ClusterOption = (typeof DH2_CANONICAL_CLUSTERS)[number];

export interface LindaFilterParams {
  searchFilter: string;
  selectedAccount: string;
  chatTypeFilter: LindaQuickPill;
  selectedCluster: string;
  unreadOnly: boolean;
}

export function matchesLindaFilters(
  conv: LindaConversationItem,
  filters: LindaFilterParams
): boolean {
  const { searchFilter, selectedAccount, chatTypeFilter, selectedCluster, unreadOnly } = filters;

  // 1. Text search
  if (searchFilter) {
    const q = searchFilter.toLowerCase();
    const matches =
      conv.contactName?.toLowerCase().includes(q) ||
      conv.phone?.toLowerCase().includes(q) ||
      conv.lastMessage?.toLowerCase().includes(q) ||
      conv.unit?.toLowerCase().includes(q);
    if (!matches) return false;
  }

  // 2. Account filter
  if (selectedAccount !== 'ALL') {
    const cAcc = (conv as LindaConversationItem & { accountPhone?: string }).accountPhone;
    if (cAcc && cAcc !== selectedAccount && !selectedAccount.includes(cAcc)) return false;
  }

  // 3. Cluster filter
  if (selectedCluster && selectedCluster !== 'ALL') {
    const clusterTarget = selectedCluster.toLowerCase();
    const convCluster = String(conv.cluster || '').toLowerCase();
    const convUnit = String(conv.unit || '').toLowerCase();
    if (!convCluster.includes(clusterTarget) && !convUnit.includes(clusterTarget)) {
      return false;
    }
  }

  // 4. Unread filter
  if (unreadOnly && (!conv.unreadCount || conv.unreadCount <= 0)) {
    return false;
  }

  // 5. Quick Pills & Category Filters
  switch (chatTypeFilter) {
    case 'hot_leads':
      return Boolean(
        conv.sentiment === 'URGENT' ||
        conv.campaignTag?.toLowerCase().includes('hot') ||
        conv.isCampaignLead
      );
    case 'replied':
      return Boolean(
        conv.lastMessage &&
        !conv.lastMessage.startsWith('Dispatched:') &&
        !conv.lastMessage.startsWith('Automated:')
      );
    case 'stage_2_closers':
      return Boolean(
        conv.stage === 'stage_2' ||
        conv.stage === 'stage_3' ||
        conv.intent === 'LANDLORD_ACQUISITION'
      );
    case 'tenanted_dnd':
      return Boolean(
        conv.intent === 'EJARI_RENEWAL' ||
        conv.lastMessage?.toLowerCase().includes('not interested') ||
        conv.lastMessage?.toLowerCase().includes('tenanted')
      );
    case 'landlords':
      return Boolean(
        conv.intent === 'LANDLORD_ACQUISITION' ||
        conv.intent === 'EJARI_RENEWAL' ||
        conv.intent === 'PROPERTY_MGMT' ||
        conv.intent === 'RENT' ||
        conv.contactName?.toLowerCase().includes('owner') ||
        conv.contactName?.toLowerCase().includes('landlord')
      );
    case 'campaign':
      return Boolean(conv.isCampaignLead);
    case 'direct':
      return !conv.isGroup;
    case 'groups':
      return Boolean(conv.isGroup);
    case 'all':
    default:
      return true;
  }
}
