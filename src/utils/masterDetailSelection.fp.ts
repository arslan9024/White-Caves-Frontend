// ============================================================================
// FILE: White-Caves-Frontend/src/utils/masterDetailSelection.fp.ts
// AEGIS V6.0 | Generic Pure Master-Detail Selection & Auto-Focus (< 60 lines)
// ============================================================================

export interface IdentifiableEntity {
  readonly id: string;
}

/**
 * 1.1 Resolve the active entity ID for a Master-Detail inspector.
 * Preserves current selection when still present; otherwise auto-focuses the
 * first item matching `isPriority`, falling back to the first item.
 */
export function resolveSelectedEntityId<T extends IdentifiableEntity>(
  items: readonly T[],
  currentSelectedId: string | null,
  isPriority?: (item: T) => boolean
): string | null {
  if (items.length === 0) return null;

  if (currentSelectedId && items.some(item => item.id === currentSelectedId)) {
    return currentSelectedId;
  }

  if (isPriority) {
    const priorityItem = items.find(isPriority);
    if (priorityItem) return priorityItem.id;
  }

  return items[0]?.id ?? null;
}

/**
 * 1.2 Return the active Entity<T> for the Col 3 inspector.
 */
export function selectActiveEntity<T extends IdentifiableEntity>(
  items: readonly T[],
  currentSelectedId: string | null,
  isPriority?: (item: T) => boolean
): T | null {
  const resolvedId = resolveSelectedEntityId(items, currentSelectedId, isPriority);
  if (!resolvedId) return null;
  return items.find(item => item.id === resolvedId) ?? null;
}
