export type PrivacyScope = 'HUB' | 'SANCTUM';

export interface PrivacyOverrideState {
  readonly masked: boolean;
  readonly token: string | null;
  readonly expiresAt: number | null;
  readonly scope: PrivacyScope;
}

export function formatRemainingTtl(expiresAt: number | null, nowMs = Date.now()): string {
  if (!expiresAt) return '00:00';
  const diffSec = Math.max(0, Math.floor((expiresAt - nowMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function maskSensitiveText(value: string | null | undefined, masked: boolean, keep = 2): string {
  if (!value) return '•••';
  if (!masked) return value;
  const trimmed = value.trim();
  if (trimmed.length <= keep) return '•••';
  return `${trimmed.slice(0, keep)}${'•'.repeat(Math.min(6, trimmed.length - keep))}`;
}
