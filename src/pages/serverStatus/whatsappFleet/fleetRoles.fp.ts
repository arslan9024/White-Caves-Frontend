// src/pages/serverStatus/whatsappFleet/fleetRoles.fp.ts (< 350 lines | AEG-042, AEG-043-P, AEG-046)
import {
  maskPhoneDigitsForDisplay,
  resolveSimSlotIndex,
  toCanonicalPhoneDigits,
} from '../../../../shared/domain/whatsappPhoneDigits.fp';
import {
  DEFAULT_TIER_FEATURES,
  FALLBACK_MASKED_MSISDN,
  FLEET_LOCK_REASON_LABELS,
  FLEET_MASTER_PHONE_DIGITS,
  NINA_CAMPAIGN_FEATURES,
  UNDER_REVIEW_RESERVED_SUFFIX,
} from './fleetRoles.constants';
import type {
  EditableRoleTier,
  FleetSimApprovalStatus,
  FleetSimRoleDTO,
  FleetSimRoleTier,
  NinaCampaignFeature,
  NinaFeaturePermissions,
  WhatsAppFleetViewTab,
} from './fleetRoles.types';

export { resolveSimSlotIndex };

export function maskMsisdnAeg043p(raw?: string | null): string {
  const value = String(raw ?? '').trim();
  return value || FALLBACK_MASKED_MSISDN;
}

export function resolveSafeMaskedPhone(sim: {
  readonly maskedMsisdn?: string | null;
  readonly displayPhone?: string | null;
  readonly phoneDigits?: string | null;
}): string {
  const candidate = (sim.displayPhone || sim.maskedMsisdn || '').trim();
  if (candidate) return candidate;
  if (sim.phoneDigits) {
    const masked = maskPhoneDigitsForDisplay(sim.phoneDigits);
    if (masked && masked.startsWith('***')) return masked;
  }
  return FALLBACK_MASKED_MSISDN;
}

export function isSovereignMasterPhone(phoneDigits?: string | null): boolean {
  const normalized = toCanonicalPhoneDigits(String(phoneDigits ?? ''));
  return Boolean(normalized) && normalized === FLEET_MASTER_PHONE_DIGITS;
}

export function isSovereignMasterSim(
  sim: Pick<FleetSimRoleDTO, 'phoneDigits' | 'roleTier'>
): boolean {
  return sim.roleTier === 'SOVEREIGN_MASTER' || isSovereignMasterPhone(sim.phoneDigits);
}

export function isUnderReviewSim(
  sim: Pick<FleetSimRoleDTO, 'approvalStatus' | 'maskedMsisdn' | 'phoneDigits'>
): boolean {
  if (sim.approvalStatus === 'UNDER_REVIEW') return true;
  // Defense-in-depth Gate 2 guard for reserved UNDER_REVIEW suffix (BUG-7a)
  const maskedDigits = (sim.maskedMsisdn ?? '').replace(/\D/g, '');
  const phoneDigits = (sim.phoneDigits ?? '').replace(/\D/g, '');
  return (
    maskedDigits.endsWith(UNDER_REVIEW_RESERVED_SUFFIX) ||
    phoneDigits.endsWith(UNDER_REVIEW_RESERVED_SUFFIX)
  );
}

export function getSimLockSummary(sim: FleetSimRoleDTO): {
  readonly locked: boolean;
  readonly reasonLabel: string | null;
} {
  if (isSovereignMasterSim(sim)) {
    return {
      locked: true,
      reasonLabel: FLEET_LOCK_REASON_LABELS.SOVEREIGN_MASTER_LOCKED,
    };
  }
  if (isUnderReviewSim(sim)) {
    return {
      locked: true,
      reasonLabel: FLEET_LOCK_REASON_LABELS.UNDER_REVIEW_READ_ONLY,
    };
  }
  if (sim.isLocked) {
    return {
      locked: true,
      reasonLabel: sim.lockedReason || FLEET_LOCK_REASON_LABELS.POLICY_DISABLED,
    };
  }
  return { locked: false, reasonLabel: null };
}

export function isFeatureSwitchDisabled(
  sim: FleetSimRoleDTO,
  feature: NinaCampaignFeature
): { readonly disabled: boolean; readonly reason: string | null } {
  if (isSovereignMasterSim(sim)) {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.SOVEREIGN_MASTER_LOCKED,
    };
  }
  if (isUnderReviewSim(sim)) {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.UNDER_REVIEW_READ_ONLY,
    };
  }
  if (feature === 'FLEET_ADMIN_OVERRIDE') {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.MASTER_ONLY,
    };
  }
  if (feature === 'OWNER_CONTACT_UNMASK' && sim.roleTier === 'HUNTER') {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.HUNTER_UNMASK_BLOCKED,
    };
  }
  if (Array.isArray(sim.disabledFeatures) && sim.disabledFeatures.includes(feature)) {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.POLICY_DISABLED,
    };
  }
  return { disabled: false, reason: null };
}

export function isPresetFeatureDisabled(
  roleTier: EditableRoleTier,
  feature: NinaCampaignFeature
): { readonly disabled: boolean; readonly reason: string | null } {
  if (feature === 'FLEET_ADMIN_OVERRIDE') {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.MASTER_ONLY,
    };
  }
  if (feature === 'OWNER_CONTACT_UNMASK' && roleTier === 'HUNTER') {
    return {
      disabled: true,
      reason: FLEET_LOCK_REASON_LABELS.HUNTER_UNMASK_BLOCKED,
    };
  }
  return { disabled: false, reason: null };
}

export function buildDefaultFeaturesForTier(roleTier: FleetSimRoleTier): NinaFeaturePermissions {
  return { ...DEFAULT_TIER_FEATURES[roleTier] };
}

export function sanitizePresetFeaturesForTier(
  roleTier: EditableRoleTier,
  requested: Partial<NinaFeaturePermissions>
): NinaFeaturePermissions {
  const base = buildDefaultFeaturesForTier(roleTier);
  const next: NinaFeaturePermissions = { ...base };
  for (const feature of NINA_CAMPAIGN_FEATURES) {
    if (requested[feature] !== undefined) {
      next[feature] = Boolean(requested[feature]);
    }
  }
  next.FLEET_ADMIN_OVERRIDE = false;
  if (roleTier === 'HUNTER') {
    next.OWNER_CONTACT_UNMASK = false;
  }
  return next;
}

export function sortFleetSimRoles(sims: readonly FleetSimRoleDTO[]): FleetSimRoleDTO[] {
  return [...sims].sort((a, b) => {
    const aMaster = isSovereignMasterSim(a);
    const bMaster = isSovereignMasterSim(b);
    if (aMaster && !bMaster) return -1;
    if (!aMaster && bMaster) return 1;
    return a.phoneDigits.localeCompare(b.phoneDigits);
  });
}

export function upsertSimRoleInList(
  sims: readonly FleetSimRoleDTO[],
  updated: FleetSimRoleDTO
): FleetSimRoleDTO[] {
  const exists = sims.some(item => item.phoneDigits === updated.phoneDigits);
  const next = exists
    ? sims.map(item => (item.phoneDigits === updated.phoneDigits ? updated : item))
    : [...sims, updated];
  return sortFleetSimRoles(next);
}

export function resolveInitialFleetViewTab(search: string): WhatsAppFleetViewTab {
  const params = new URLSearchParams(search);
  const raw = params.get('tab')?.trim().toLowerCase();
  if (raw === 'roles' || raw === 'admin-roles' || raw === 'admin_roles') {
    return 'ADMIN_ROLES';
  }
  return 'FLEET_LIVE';
}

export function resolveApprovalBadgeClass(status: FleetSimApprovalStatus): string {
  switch (status) {
    case 'APPROVED':
      return 'border-emerald-700/70 bg-emerald-950/60 text-emerald-300';
    case 'PENDING':
      return 'border-amber-700/70 bg-amber-950/60 text-amber-200';
    case 'SUSPENDED':
      return 'border-red-800/70 bg-red-950/60 text-red-300';
    case 'UNDER_REVIEW':
      return 'border-rose-600/70 bg-rose-950/70 text-rose-200';
    default:
      return 'border-slate-700 bg-slate-900 text-slate-300';
  }
}

export function resolveTierBadgeClass(tier: FleetSimRoleTier): string {
  switch (tier) {
    case 'SOVEREIGN_MASTER':
      return 'border-red-600/80 bg-red-950/80 text-red-200';
    case 'MASTER_HELPER':
      return 'border-cyan-700/70 bg-cyan-950/60 text-cyan-200';
    case 'SERVANT':
      return 'border-indigo-700/70 bg-indigo-950/60 text-indigo-200';
    case 'HUNTER':
      return 'border-slate-700 bg-slate-900 text-slate-300';
    default:
      return 'border-slate-700 bg-slate-900 text-slate-300';
  }
}

export function summarizeFleetRoles(sims: readonly FleetSimRoleDTO[]): {
  readonly total: number;
  readonly approved: number;
  readonly pending: number;
  readonly suspended: number;
  readonly underReview: number;
} {
  let approved = 0;
  let pending = 0;
  let suspended = 0;
  let underReview = 0;

  for (const sim of sims) {
    if (sim.approvalStatus === 'APPROVED') approved += 1;
    else if (sim.approvalStatus === 'PENDING') pending += 1;
    else if (sim.approvalStatus === 'SUSPENDED') suspended += 1;
    else if (sim.approvalStatus === 'UNDER_REVIEW') underReview += 1;
  }

  return {
    total: sims.length,
    approved,
    pending,
    suspended,
    underReview,
  };
}
