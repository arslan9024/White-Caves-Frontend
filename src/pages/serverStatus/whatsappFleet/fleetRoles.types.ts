// src/pages/serverStatus/whatsappFleet/fleetRoles.types.ts (< 350 lines | AEG-042, AEG-043-P, AEG-047)

export type FleetSimRoleTier = 'SOVEREIGN_MASTER' | 'MASTER_HELPER' | 'SERVANT' | 'HUNTER';

export type FleetSimApprovalStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED' | 'UNDER_REVIEW';

export type NinaCampaignFeature =
  | 'COLD_INVENTORY_SCOUT'
  | 'COLD_LEAD_OUTREACH'
  | 'WARM_NURTURE_FOLLOWUP'
  | 'VIEWING_SCHEDULER'
  | 'DOCUMENT_COLLECTION'
  | 'DEAL_CLOSING_NEGOTIATION'
  | 'OWNER_CONTACT_UNMASK'
  | 'FLEET_ADMIN_OVERRIDE';

export type NinaFeaturePermissions = Record<NinaCampaignFeature, boolean>;

export interface FleetSimRoleDTO {
  readonly simIndex: number;
  readonly simId: string;
  readonly sessionId: string;
  readonly maskedMsisdn: string;
  readonly displayName: string;
  readonly roleTier: FleetSimRoleTier;
  readonly approvalStatus: FleetSimApprovalStatus;
  readonly features: NinaFeaturePermissions;
  readonly isLocked: boolean;
  readonly lockedReason: string | null;
  readonly disabledFeatures: NinaCampaignFeature[];
  readonly snapshotSha256: string | null;
  readonly snapshotUpdatedAt: string | null;
  readonly approvedAt: string | null;
  readonly updatedAt: string;
}

export type EditableRoleTier = Exclude<FleetSimRoleTier, 'SOVEREIGN_MASTER'>;

export interface WhatsAppFleetRolePresetDTO {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly roleTier: EditableRoleTier;
  readonly features: NinaFeaturePermissions;
  readonly isSystem: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface NinaFeatureMeta {
  readonly key: NinaCampaignFeature;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
}

export interface FleetRolesResponseData {
  readonly sims: FleetSimRoleDTO[];
  readonly presets: WhatsAppFleetRolePresetDTO[];
}

export interface FleetRolePatchPayload {
  readonly roleTier?: EditableRoleTier;
  readonly approvalStatus?: Exclude<FleetSimApprovalStatus, 'UNDER_REVIEW'>;
  readonly features?: Partial<NinaFeaturePermissions>;
  readonly presetId?: string;
  readonly displayName?: string;
}

export interface CreateFleetRolePresetPayload {
  readonly name: string;
  readonly description?: string;
  readonly roleTier: EditableRoleTier;
  readonly features: NinaFeaturePermissions;
}

export type WhatsAppFleetViewTab = 'FLEET_LIVE' | 'ADMIN_ROLES';
