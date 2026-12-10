// FILE: src/components/linda/lindaNav.data.ts
/**
 * Single Source of Truth for Linda AI Nested-to-Leaf Navigation (AEGIS V6.0)
 * Synchronizes Left Sidebar, Linda sticky sub-header tabs, and breadcrumbs.
 */

export type LindaLeafId =
  | 'active-chats'
  | 'pending-approval'
  | 'escalated'
  | 'viewings-calendar'
  | 'lead-intents'
  | 'guardrails'
  | 'templates'
  | 'analytics';

export interface LindaNavLeaf {
  id: LindaLeafId;
  label: string;
  i18nKey: string;
  route: string;
  groupId: 'conversations' | 'pipeline' | 'brain-ops';
}

export interface LindaNavGroup {
  id: 'conversations' | 'pipeline' | 'brain-ops';
  label: string;
  i18nKey: string;
  leaves: LindaNavLeaf[];
}

export const LINDA_NAV_GROUPS: LindaNavGroup[] = [
  {
    id: 'conversations',
    label: 'Conversations',
    i18nKey: 'linda.nav.conversations',
    leaves: [
      {
        id: 'active-chats',
        label: 'Active Chats',
        i18nKey: 'linda.nav.activeChats',
        route: '/server-status/linda-nina/inbox3',
        groupId: 'conversations',
      },
      {
        id: 'pending-approval',
        label: 'Pending Approval',
        i18nKey: 'linda.nav.pendingApproval',
        route: '/server-status/linda-nina/md-approvals',
        groupId: 'conversations',
      },
      {
        id: 'escalated',
        label: 'Escalated',
        i18nKey: 'linda.nav.escalated',
        route: '/server-status/linda-nina/hot-leads',
        groupId: 'conversations',
      },
    ],
  },
  {
    id: 'pipeline',
    label: 'Pipeline',
    i18nKey: 'linda.nav.pipeline',
    leaves: [
      {
        id: 'viewings-calendar',
        label: 'Viewings Calendar',
        i18nKey: 'linda.nav.viewingsCalendar',
        route: '/server-status/linda-nina/viewings',
        groupId: 'pipeline',
      },
      {
        id: 'lead-intents',
        label: 'Lead Intents',
        i18nKey: 'linda.nav.leadIntents',
        route: '/server-status/linda-nina/hot-leads',
        groupId: 'pipeline',
      },
    ],
  },
  {
    id: 'brain-ops',
    label: 'Brain & Ops',
    i18nKey: 'linda.nav.brainOps',
    leaves: [
      {
        id: 'guardrails',
        label: 'Guardrails',
        i18nKey: 'linda.nav.guardrails',
        route: '/server-status/linda-nina/pillars',
        groupId: 'brain-ops',
      },
      {
        id: 'templates',
        label: 'Templates',
        i18nKey: 'linda.nav.templates',
        route: '/server-status/linda-nina/campaigns',
        groupId: 'brain-ops',
      },
      {
        id: 'analytics',
        label: 'Analytics',
        i18nKey: 'linda.nav.analytics',
        route: '/server-status/linda-nina/analytics',
        groupId: 'brain-ops',
      },
    ],
  },
];

export const LINDA_ALL_LEAVES: LindaNavLeaf[] = LINDA_NAV_GROUPS.flatMap(g => g.leaves);

export function getLindaLeafById(id: string | null | undefined): LindaNavLeaf {
  return LINDA_ALL_LEAVES.find(l => l.id === id) ?? LINDA_ALL_LEAVES[0];
}
