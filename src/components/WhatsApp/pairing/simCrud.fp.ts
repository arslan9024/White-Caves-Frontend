// src/components/WhatsApp/pairing/simCrud.fp.ts (< 80 lines | AEG-042)
export type SimTierOption = 'MASTER' | 'HUNTER' | 'BACKUP';

export interface SimCrudFormValues {
  readonly phoneNumber: string;
  readonly tier: SimTierOption;
  readonly displayName: string;
}

export interface SimCrudValidationResult {
  readonly ok: boolean;
  readonly normalizedE164?: string;
  readonly error?: string;
}

export const SIM_TIER_OPTIONS: readonly {
  readonly value: SimTierOption;
  readonly label: string;
}[] = [
  { value: 'MASTER', label: 'Master (Primary)' },
  { value: 'HUNTER', label: 'Hunter (Outbound)' },
  { value: 'BACKUP', label: 'Backup (Standby)' },
];

/**
 * Formats a raw phone string into clean E.164-friendly digits (preserving leading +).
 */
export function formatPhoneInputE164(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '').slice(0, 15);
  return hasPlus ? `+${digits}` : digits;
}

/**
 * Validates E.164 phone number (7-15 digits) and returns typed result (TURING-RETURN-STATUS-022).
 */
export function validateSimCrudInput(values: SimCrudFormValues): SimCrudValidationResult {
  const digits = values.phoneNumber.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return {
      ok: false,
      error: 'Enter a valid E.164 phone number (7–15 digits, e.g. +971505760056).',
    };
  }
  return {
    ok: true,
    normalizedE164: `+${digits}`,
  };
}
