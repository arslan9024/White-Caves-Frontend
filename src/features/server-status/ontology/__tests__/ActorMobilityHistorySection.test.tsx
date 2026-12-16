/**
 * @file src/features/server-status/ontology/__tests__/ActorMobilityHistorySection.test.tsx
 * @description Component tests for ActorMobilityHistorySection & actorMobilityAudit.fp.
 */

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ActorMobilityHistorySection } from '../ActorMobilityHistorySection';
import { formatMobilityAuditEntry, maskActorIdentifier } from '../actorMobilityAudit.fp';

describe('actorMobilityAudit.fp', () => {
  it('masks actor identifiers while preserving AEG-043-P markers', () => {
    expect(maskActorIdentifier('')).toBe('SYSTEM_SOVEREIGN');
    expect(maskActorIdentifier('MD-01')).toBe('MD-•••01');
    expect(maskActorIdentifier('***MASKED(AEG-043-P)***')).toBe('***MASKED(AEG-043-P)***');
  });

  it('formats mobility audit entry', () => {
    const row = formatMobilityAuditEntry({
      auditId: 'AUD-1',
      employeeId: 'EMP-CLAIRE',
      action: 'PROMOTE_ACTOR',
      sourceTier: 'SUPERVISOR',
      targetTier: 'AMGR',
      sourceObjectId: 'SEC-06-01-01',
      targetObjectId: 'UNIT-06-01-01',
      performedBy: 'MD-01',
      timestamp: '2026-12-16T10:00:00.000Z',
    });

    expect(row.actionLabel).toBe('Promote');
    expect(row.transitionSummary).toBe('SUPERVISOR -> AMGR');
    expect(row.stationSummary).toBe('SEC-06-01-01 -> UNIT-06-01-01');
    expect(row.performedByLabel).toBe('MD-•••01');
  });
});

describe('ActorMobilityHistorySection', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders empty state when no history is returned', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true, actorId: 'EMP-CLAIRE', history: [] }),
    } as Response);

    render(<ActorMobilityHistorySection actorId="EMP-CLAIRE" />);

    await waitFor(() => {
      expect(screen.getByText('No recent mobility transitions recorded.')).toBeInTheDocument();
    });
  });

  it('renders masked mobility audit entries from API', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        actorId: 'EMP-CLAIRE',
        history: [
          {
            auditId: 'AUD-MOB-1',
            employeeId: 'EMP-CLAIRE',
            action: 'PROMOTE_ACTOR',
            sourceTier: 'SUPERVISOR',
            targetTier: 'AMGR',
            sourceObjectId: 'SEC-06-01-01',
            targetObjectId: 'UNIT-06-01-01',
            performedBy: 'MD-01',
            timestamp: '2026-12-16T10:00:00.000Z',
          },
        ],
      }),
    } as Response);

    render(<ActorMobilityHistorySection actorId="EMP-CLAIRE" />);

    await waitFor(() => {
      expect(screen.getByText('Promote: SUPERVISOR -> AMGR')).toBeInTheDocument();
      expect(screen.getByText(/SEC-06-01-01 -> UNIT-06-01-01/)).toBeInTheDocument();
      expect(screen.getByText(/By MD-•••01/)).toBeInTheDocument();
    });
  });
});
