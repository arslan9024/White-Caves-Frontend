/**
 * Pure functional supervisor routing for Floor 6 (Sales & Leasing) and Floor 7 (Property Inventory).
 * Diana is locked exclusively on outbound Email Campaigns and never assigned to sales deals.
 */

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
    name: 'Daisy',
    floor: 6,
    department: 'Leasing',
    roleCode: 'SUP-LS-06',
  },
  off_plan_sale: {
    name: 'Claire Sinclair',
    floor: 6,
    department: 'Off-Plan Sales',
    roleCode: 'SUP-OP-06',
  },
  secondary_sale: {
    name: 'Victoria Sterling',
    floor: 6,
    department: 'Secondary Market Sales',
    roleCode: 'SUP-SM-06',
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

export function isDianaLockedToEmailCampaigns(
  supervisorName: string,
  category: TaskCategory
): boolean {
  if (supervisorName.trim().toLowerCase() !== 'diana') return false;
  return category !== 'email_campaign';
}
