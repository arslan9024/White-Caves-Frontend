/**
 * AEG-043-P Public Privacy Law — Pure functional entity masking.
 * Masks doorNumber, plotNumber, sdNumber, municipalityNo, dewaPremiseNo,
 * and owner contacts across UI views, Redux DevTools, and exports.
 */

export const SENSITIVE_ENTITY_FIELDS = [
  'doorNumber',
  'plotNumber',
  'sdNumber',
  'municipalityNo',
  'dewaPremiseNo',
  'ownerPhone',
  'ownerEmail',
  'ownerContact',
] as const;

export type SensitiveEntityField = (typeof SENSITIVE_ENTITY_FIELDS)[number];

export function maskValue(value: string | null | undefined): string {
  if (!value) return '••••';
  const trimmed = value.trim();
  if (trimmed.length <= 2) return '••••';
  return `${trimmed.slice(0, 2)}••••${trimmed.slice(-1)}`;
}

export function maskEntity<T extends Record<string, unknown>>(entity: T, isAuthorized = false): T {
  if (isAuthorized || !entity || typeof entity !== 'object') {
    return entity;
  }

  const masked: Record<string, unknown> = { ...entity };
  for (const field of SENSITIVE_ENTITY_FIELDS) {
    if (field in masked && masked[field] != null) {
      masked[field] = maskValue(String(masked[field]));
    }
  }
  return masked as T;
}

export function maskEntities<T extends Record<string, unknown>>(
  entities: readonly T[],
  isAuthorized = false
): T[] {
  if (isAuthorized) return [...entities];
  return entities.map(item => maskEntity(item, false));
}
