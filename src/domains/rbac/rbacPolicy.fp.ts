/**
 * Pure functional RBAC policy & AEG-043-P privacy masking.
 */

export type RbacRole =
  'hunter' | 'captain' | 'admin' | 'employee' | 'supervisor' | 'director' | 'md';

export interface RbacSubject {
  userId: string;
  name: string;
  role: RbacRole;
  assignedFloors: number[];
  isEmployee: boolean;
}

export interface OwnerContactPayload {
  ownerName?: string | null;
  ownerPhone?: string | null;
  ownerEmail?: string | null;
  unitNumber?: string | null;
  dewaNumber?: string | null;
}

export interface MaskedOwnerContact {
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  unitNumber: string;
  dewaNumber: string;
  isMasked: boolean;
}

const MASKED_PLACEHOLDER = '••• RESTRICTED (AEG-043-P) •••';

export function normalizeRbacRole(rawRole?: string | null): RbacRole {
  const normalized = (rawRole ?? '').trim().toLowerCase();
  if (normalized === 'hunter' || normalized.includes('hunter')) return 'hunter';
  if (normalized === 'captain' || normalized.includes('captain')) return 'captain';
  if (normalized === 'admin' || normalized.includes('admin')) return 'admin';
  if (normalized === 'supervisor') return 'supervisor';
  if (normalized === 'director') return 'director';
  if (normalized === 'md') return 'md';
  return 'employee';
}

export function resolveAssignedFloors(role: RbacRole, explicitFloors?: number[]): number[] {
  if (explicitFloors && explicitFloors.length > 0) {
    return Array.from(new Set(explicitFloors)).sort((a, b) => a - b);
  }
  if (role === 'captain') return [6, 7];
  if (role === 'hunter') return [7];
  return [6];
}

export function canViewUnmaskedOwnerContact(
  subject: Pick<RbacSubject, 'role' | 'isEmployee'>,
  stage1Verified: boolean
): boolean {
  if (subject.role === 'admin' || subject.role === 'director' || subject.role === 'md') return true;
  if (subject.role === 'captain' && subject.isEmployee) return stage1Verified;
  return false;
}

export function applyOwnerPrivacyMask(
  payload: OwnerContactPayload,
  subject: Pick<RbacSubject, 'role' | 'isEmployee'>,
  stage1Verified = false
): MaskedOwnerContact {
  const allowed = canViewUnmaskedOwnerContact(subject, stage1Verified);
  if (!allowed) {
    return {
      ownerName: MASKED_PLACEHOLDER,
      ownerPhone: MASKED_PLACEHOLDER,
      ownerEmail: MASKED_PLACEHOLDER,
      unitNumber: payload.unitNumber
        ? `UNIT-${payload.unitNumber.slice(-2).padStart(2, '0')}`
        : MASKED_PLACEHOLDER,
      dewaNumber: MASKED_PLACEHOLDER,
      isMasked: true,
    };
  }
  return {
    ownerName: payload.ownerName ?? 'N/A',
    ownerPhone: payload.ownerPhone ?? 'N/A',
    ownerEmail: payload.ownerEmail ?? 'N/A',
    unitNumber: payload.unitNumber ?? 'N/A',
    dewaNumber: payload.dewaNumber ?? 'N/A',
    isMasked: false,
  };
}
