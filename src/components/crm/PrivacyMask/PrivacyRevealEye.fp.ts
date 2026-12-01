export interface PrivacyAuditEvent {
  unitId: string;
  field: 'doorNumber' | 'plotNumber' | 'dewaPremiseNo' | 'landlordContact';
  userId: string;
  timestamp: string;
}

export function canRevealSensitiveUnitFields(role?: string, isAuthorized?: boolean): boolean {
  if (isAuthorized === false) return false;
  if (isAuthorized === true) return true;
  return role === 'MD' || role === 'ADMIN' || role === 'SUPERVISOR' || role === 'AUTHORIZED_AGENT';
}

export function maskSensitiveValue(value: string, revealed: boolean): string {
  if (revealed) return value;
  if (!value) return '••••';
  if (value.length <= 2) return '••';
  return `${value.slice(0, 1)}${'•'.repeat(Math.min(6, value.length - 2))}${value.slice(-1)}`;
}
