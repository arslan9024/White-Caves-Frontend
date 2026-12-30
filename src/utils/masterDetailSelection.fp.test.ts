// ============================================================================
// FILE: White-Caves-Frontend/src/utils/masterDetailSelection.fp.test.ts
// AEGIS V6.0 | Unit Tests for Generic Master-Detail Selection
// ============================================================================

import { describe, expect, it } from 'vitest';
import { resolveSelectedEntityId, selectActiveEntity } from './masterDetailSelection.fp';

interface TestRow {
  readonly id: string;
  readonly urgent: boolean;
}

describe('masterDetailSelection.fp', () => {
  const rows: TestRow[] = [
    { id: '1', urgent: false },
    { id: '2', urgent: true },
    { id: '3', urgent: false },
  ];

  it('auto-picks first priority item when none selected', () => {
    expect(resolveSelectedEntityId(rows, null, r => r.urgent)).toBe('2');
  });

  it('preserves current selection when still present', () => {
    expect(resolveSelectedEntityId(rows, '3', r => r.urgent)).toBe('3');
  });

  it('falls back to first item when no priority item matches', () => {
    expect(resolveSelectedEntityId(rows, null, () => false)).toBe('1');
  });

  it('returns null when collection is empty', () => {
    expect(resolveSelectedEntityId([], null)).toBeNull();
    expect(selectActiveEntity([], null)).toBeNull();
  });
});
