import type { UserProfile } from '../../../shared/contracts/profile.contract';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function calculateProfileCompleteness(profile: UserProfile): {
  percent: number;
  missingFields: string[];
} {
  const checks: Array<[string, boolean]> = [
    ['fullName', Boolean(profile.fullName?.trim())],
    ['phone', Boolean(profile.phone?.trim())],
    ['reraBrn', Boolean(profile.reraBrn?.trim())],
    ['departmentFloor', Boolean(profile.departmentFloor?.trim())],
    ['avatarUrl', Boolean(profile.avatarUrl?.trim())],
  ];
  const missingFields = checks.filter(([, ok]) => !ok).map(([field]) => field);
  const percent = Math.round(((checks.length - missingFields.length) / checks.length) * 100);
  return { percent, missingFields };
}

export function validateAvatarFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { valid: false, error: 'Unsupported format. Please upload JPEG, PNG, or WebP.' };
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return { valid: false, error: 'Image must be 5MB or smaller.' };
  }
  return { valid: true };
}

const AVATAR_GRADIENTS = [
  'from-red-500 to-rose-700',
  'from-slate-700 to-slate-900',
  'from-emerald-600 to-teal-800',
  'from-amber-500 to-orange-700',
  'from-indigo-600 to-slate-800',
] as const;

export function computeAvatarGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}
