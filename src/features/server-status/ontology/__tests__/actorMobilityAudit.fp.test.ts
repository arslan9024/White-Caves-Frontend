import { describe, it, expect } from 'vitest';
import {
  maskActorIdentifier,
  formatMobilityAuditEntry,
  type MaskedMobilityAuditItem,
} from '../actorMobilityAudit.fp';

describe('actorMobilityAudit.fp', () => {
  it('masks raw actor identifiers and preserves empty/already-masked values', () => {
    expect(maskActorIdentifier('')).toBe('SYSTEM_SOVEREIGN');
    expect(maskActorIdentifier('MASKED(AEG-043-P):actor')).toBe('MASKED(AEG-043-P):actor');
    expect(maskActorIdentifier('EMP-12345')).toBe('EMP•••45');
  });

  it('formats a mobility audit entry deterministically', () => {
    const item: MaskedMobilityAuditItem = {
      auditId: 'aud-1',
      employeeId: 'EMP-001',
      action: 'PROMOTE_ACTOR',
      sourceTier: 'SUPERVISOR',
      targetTier: 'AMGR',
      sourceObjectId: 'SEC-06-01-01',
      targetObjectId: 'DIV-06-01',
      performedBy: 'MD-01-ADMIN',
      timestamp: 'invalid-date',
    };

    const row = formatMobilityAuditEntry(item);
    expect(row.id).toBe('aud-1');
    expect(row.actionLabel).toBe('Promote');
    expect(row.transitionSummary).toBe('SUPERVISOR -> AMGR');
    expect(row.stationSummary).toBe('SEC-06-01-01 -> DIV-06-01');
    expect(row.performedByLabel).toBe('MD-•••IN');
    expect(row.formattedTime).toBe('invalid-date');
  });
});
