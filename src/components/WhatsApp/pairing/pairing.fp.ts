// src/components/WhatsApp/pairing/pairing.fp.ts (< 350 lines | AEG-042, AEG-046)
import { RECOVERED_SIM_STATUSES } from './pairing.constants';

export function isRecoveredSimStatus(status?: string | null, paired?: boolean): boolean {
  if (paired) return true;
  if (!status) return false;
  return RECOVERED_SIM_STATUSES.has(status.toUpperCase());
}

export function isPlaceholderSimPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length < 8 || digitsOnly.endsWith('0000');
}
