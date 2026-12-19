/**
 * Pure functional supervisor routing for Floor 6 (Sales & Leasing) and Floor 7 (Property Inventory).
 * Diana is locked exclusively on outbound Email Campaigns and never assigned to sales deals.
 */

import {
  FLOOR_6_SUPERVISORS,
  normalizeBusinessActivity,
} from '../../../shared/contracts/salesActivity.constants';
import type {
  BusinessActivity,
  FloorSupervisorBinding,
} from '../../../shared/contracts/salesActivity.types';

export type TaskCategory =
  | 'inventory_scouting'
  | 'property_verification_5pt'
  | 'leasing_deal'
  | 'off_plan_sale'
  | 'secondary_sale'
  | 'email_campaign';

export interface SupervisorTarget {
  name: string;
  floor: number;
  department: string;
  roleCode: string;
  lockedScope?: string;
}

export const FLOOR_6_ACTIVITY_ROUTING: Readonly<Record<BusinessActivity, FloorSupervisorBinding>> =
  FLOOR_6_SUPERVISORS;

const SUPERVISOR_DIRECTORY: Record<TaskCategory, SupervisorTarget> = {
  inventory_scouting: {
    name: 'Mary',
    floor: 7,
    department: 'Property Inventory',
    roleCode: 'SUP-INV-07',
  },
  property_verification_5pt: {
    name: 'Mary',
    floor: 7,
    department: 'Property Inventory',
    roleCode: 'SUP-INV-07',
  },
  leasing_deal: {
    name: FLOOR_6_SUPERVISORS.LEASING.supervisorName,
    floor: FLOOR_6_SUPERVISORS.LEASING.floor,
    department: 'Leasing',
    roleCode: FLOOR_6_SUPERVISORS.LEASING.supervisorCode,
  },
  off_plan_sale: {
    name: FLOOR_6_SUPERVISORS.OFF_PLAN_PRIMARY.supervisorName,
    floor: FLOOR_6_SUPERVISORS.OFF_PLAN_PRIMARY.floor,
    department: 'Off-Plan Sales',
    roleCode: FLOOR_6_SUPERVISORS.OFF_PLAN_PRIMARY.supervisorCode,
  },
  secondary_sale: {
    name: FLOOR_6_SUPERVISORS.SECONDARY_RESALE.supervisorName,
    floor: FLOOR_6_SUPERVISORS.SECONDARY_RESALE.floor,
    department: 'Secondary Market Sales',
    roleCode: FLOOR_6_SUPERVISORS.SECONDARY_RESALE.supervisorCode,
  },
  email_campaign: {
    name: 'Diana',
    floor: 5,
    department: 'Outbound Email Campaigns',
    roleCode: 'SUP-EM-05',
    lockedScope: 'EMAIL_CAMPAIGNS_ONLY',
  },
};

export function routeTaskToSupervisor(category: TaskCategory): SupervisorTarget {
  return SUPERVISOR_DIRECTORY[category];
}

export function routeBusinessActivityToSupervisor(
  rawActivity: BusinessActivity | string | null | undefined
): FloorSupervisorBinding | null {
  const activity = normalizeBusinessActivity(rawActivity);
  return activity ? FLOOR_6_ACTIVITY_ROUTING[activity] : null;
}

export function isDianaLockedToEmailCampaigns(
  supervisorName: string,
  category: TaskCategory
): boolean {
  if (supervisorName.trim().toLowerCase() !== 'diana') return false;
  return category !== 'email_campaign';
}
