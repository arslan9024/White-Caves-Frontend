// src/pages/serverStatus/whatsappFleet/fleetRoles.constants.ts (< 350 lines | AEG-042, AEG-043-P)
import { COMPANY_CONFIG } from '../../../../shared/contracts/company.config';
import type {
  EditableRoleTier,
  FleetSimApprovalStatus,
  FleetSimRoleTier,
  NinaCampaignFeature,
  NinaFeatureMeta,
  NinaFeaturePermissions,
  WhatsAppFleetViewTab,
} from './fleetRoles.types';

export const FLEET_MASTER_PHONE_DIGITS = COMPANY_CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');
export const FLEET_API_BASE = '/api/whatsapp/fleet';
export const FLEET_SNAPSHOT_API = `${FLEET_API_BASE}/snapshot`;
export const FLEET_MASTER_RECOVER_API = `${FLEET_API_BASE}/master/recover`;
export const FLEET_SIMS_API = `${FLEET_API_BASE}/sims`;
export const FLEET_ROLES_API_BASE = `${FLEET_API_BASE}/roles`;
export const FLEET_ROLES_PRESETS_API_BASE = `${FLEET_ROLES_API_BASE}/presets`;
export const FLEET_SOCKET_PATH = '/socket.io';

export const buildFleetRolePatchUrl = (phoneDigits: string): string =>
  `${FLEET_API_BASE}/${encodeURIComponent(phoneDigits)}/role`;

export const buildFleetReconnectUrl = (phoneDigits: string): string =>
  `${FLEET_API_BASE}/${encodeURIComponent(phoneDigits)}/reconnect`;

export const buildFleetPairUrl = (phoneDigits: string): string =>
  `${FLEET_API_BASE}/${encodeURIComponent(phoneDigits)}/pair`;

export const buildFleetSimDeleteUrl = (phoneDigits: string): string =>
  `${FLEET_SIMS_API}/${encodeURIComponent(phoneDigits)}`;

export const FLEET_SOCKET_EVENTS = {
  SNAPSHOT: 'whatsapp:fleet:snapshot',
  ROLES_UPDATE: 'whatsapp:fleet:roles:update',
  PRESETS_UPDATE: 'whatsapp:fleet:roles:presets:update',
} as const;

export const NINA_CAMPAIGN_FEATURES: readonly NinaCampaignFeature[] = [
  'COLD_INVENTORY_SCOUT',
  'COLD_LEAD_OUTREACH',
  'WARM_NURTURE_FOLLOWUP',
  'VIEWING_SCHEDULER',
  'DOCUMENT_COLLECTION',
  'DEAL_CLOSING_NEGOTIATION',
  'OWNER_CONTACT_UNMASK',
  'FLEET_ADMIN_OVERRIDE',
];

export const NINA_FEATURE_META: Record<NinaCampaignFeature, NinaFeatureMeta> = {
  COLD_INVENTORY_SCOUT: {
    key: 'COLD_INVENTORY_SCOUT',
    label: 'Cold Inventory Scout',
    shortLabel: 'Cold Scout',
    description: 'Allows automated cold owner/inventory discovery outreach.',
  },
  COLD_LEAD_OUTREACH: {
    key: 'COLD_LEAD_OUTREACH',
    label: 'Cold Lead Outreach',
    shortLabel: 'Cold Outreach',
    description: 'Allows initial outbound prospecting to unengaged leads.',
  },
  WARM_NURTURE_FOLLOWUP: {
    key: 'WARM_NURTURE_FOLLOWUP',
    label: 'Warm Nurture Follow-Up',
    shortLabel: 'Warm Nurture',
    description: 'Allows automated follow-up and inbound auto-replies.',
  },
  VIEWING_SCHEDULER: {
    key: 'VIEWING_SCHEDULER',
    label: 'Viewing Scheduler',
    shortLabel: 'Viewings',
    description: 'Allows Nina to coordinate and confirm property viewings.',
  },
  DOCUMENT_COLLECTION: {
    key: 'DOCUMENT_COLLECTION',
    label: 'Document Collection',
    shortLabel: 'Documents',
    description: 'Allows requesting Emirates ID, Title Deed, and Ejari docs.',
  },
  DEAL_CLOSING_NEGOTIATION: {
    key: 'DEAL_CLOSING_NEGOTIATION',
    label: 'Deal Closing Negotiation',
    shortLabel: 'Deal Closing',
    description: 'Allows price/offer negotiation and closing sequence messages.',
  },
  OWNER_CONTACT_UNMASK: {
    key: 'OWNER_CONTACT_UNMASK',
    label: 'Owner Contact Unmask',
    shortLabel: 'Owner Unmask',
    description: 'Permits unmasked owner contact escalation (AEG-043-P gated).',
  },
  FLEET_ADMIN_OVERRIDE: {
    key: 'FLEET_ADMIN_OVERRIDE',
    label: 'Fleet Admin Override',
    shortLabel: 'Admin Override',
    description: 'Sovereign fleet control & emergency override (Master exclusive).',
  },
};

export const FLEET_ROLE_TIER_OPTIONS: readonly EditableRoleTier[] = [
  'MASTER_HELPER',
  'SERVANT',
  'HUNTER',
];

export const FLEET_ROLE_TIER_LABELS: Record<FleetSimRoleTier, string> = {
  SOVEREIGN_MASTER: 'Sovereign Master',
  MASTER_HELPER: 'Master Helper',
  SERVANT: 'Servant (Internal Staff)',
  HUNTER: 'Hunter (External Scoped)',
};

export const FLEET_APPROVAL_STATUS_OPTIONS: readonly Exclude<
  FleetSimApprovalStatus,
  'UNDER_REVIEW'
>[] = ['PENDING', 'APPROVED', 'SUSPENDED'];

export const FLEET_APPROVAL_STATUS_LABELS: Record<FleetSimApprovalStatus, string> = {
  PENDING: 'PENDING (Zero Outbound)',
  APPROVED: 'APPROVED (Active)',
  SUSPENDED: 'SUSPENDED (Blocked)',
  UNDER_REVIEW: 'UNDER REVIEW (Read-Only)',
};

export const WHATSAPP_FLEET_VIEW_TABS: readonly {
  readonly id: WhatsAppFleetViewTab;
  readonly label: string;
}[] = [
  { id: 'FLEET_LIVE', label: 'Live Fleet & Vault' },
  { id: 'ADMIN_ROLES', label: 'Admin Roles & Nina Matrix' },
];

export const DEFAULT_TIER_FEATURES: Record<FleetSimRoleTier, NinaFeaturePermissions> = {
  SOVEREIGN_MASTER: {
    COLD_INVENTORY_SCOUT: true,
    COLD_LEAD_OUTREACH: true,
    WARM_NURTURE_FOLLOWUP: true,
    VIEWING_SCHEDULER: true,
    DOCUMENT_COLLECTION: true,
    DEAL_CLOSING_NEGOTIATION: true,
    OWNER_CONTACT_UNMASK: true,
    FLEET_ADMIN_OVERRIDE: true,
  },
  MASTER_HELPER: {
    COLD_INVENTORY_SCOUT: false,
    COLD_LEAD_OUTREACH: false,
    WARM_NURTURE_FOLLOWUP: true,
    VIEWING_SCHEDULER: true,
    DOCUMENT_COLLECTION: true,
    DEAL_CLOSING_NEGOTIATION: true,
    OWNER_CONTACT_UNMASK: true,
    FLEET_ADMIN_OVERRIDE: false,
  },
  SERVANT: {
    COLD_INVENTORY_SCOUT: true,
    COLD_LEAD_OUTREACH: true,
    WARM_NURTURE_FOLLOWUP: true,
    VIEWING_SCHEDULER: true,
    DOCUMENT_COLLECTION: false,
    DEAL_CLOSING_NEGOTIATION: false,
    OWNER_CONTACT_UNMASK: false,
    FLEET_ADMIN_OVERRIDE: false,
  },
  HUNTER: {
    COLD_INVENTORY_SCOUT: true,
    COLD_LEAD_OUTREACH: true,
    WARM_NURTURE_FOLLOWUP: false,
    VIEWING_SCHEDULER: false,
    DOCUMENT_COLLECTION: false,
    DEAL_CLOSING_NEGOTIATION: false,
    OWNER_CONTACT_UNMASK: false,
    FLEET_ADMIN_OVERRIDE: false,
  },
};

export const FLEET_LOCK_REASON_LABELS = {
  SOVEREIGN_MASTER_LOCKED: 'Locked: Sovereign Master (permanent)',
  UNDER_REVIEW_READ_ONLY: 'Locked: UNDER_REVIEW read-only isolation',
  MASTER_ONLY: 'Locked: Sovereign Master exclusive',
  HUNTER_UNMASK_BLOCKED: 'Locked: AEG-043-P blocked for Hunter',
  POLICY_DISABLED: 'Locked by policy',
  SERVANT_EXPLICIT_TOGGLE: 'Admin explicit toggle',
} as const;

export const FLEET_ROLES_UI_LABELS = {
  TITLE: 'Admin Roles & Nina Permission Matrix',
  SUBTITLE: 'Control fleet authority tiers, approval gates, presets, and 8 Nina switches.',
  REFRESH: 'Refresh Matrix',
  PRESETS_HEADER: 'Role Presets & Templates',
  CREATE_PRESET_BTN: 'New Preset',
  CANCEL_PRESET_BTN: 'Cancel',
  SAVE_PRESET_BTN: 'Create Preset',
  APPLY_PRESET_PLACEHOLDER: 'Apply preset...',
  NO_SIMS_MESSAGE: 'No SIM role policies registered yet.',
  NO_PRESETS_MESSAGE: 'No custom or system presets available.',
  LIVE_SOCKET_LABEL: 'LIVE SYNC',
  POLLING_SOCKET_LABEL: 'OFFLINE',
} as const;

export const UNDER_REVIEW_RESERVED_SUFFIX = '6136';
export const FALLBACK_MASKED_MSISDN = '***0000';
