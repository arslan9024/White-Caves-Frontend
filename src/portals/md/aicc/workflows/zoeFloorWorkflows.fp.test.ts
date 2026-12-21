import { describe, expect, it } from 'vitest';
import { ZOE_FLOOR_WORKFLOWS } from './zoeFloorWorkflows.constants';
import { dispatchFloorRevenueWorkflow, getFloorWorkflow } from './zoeFloorWorkflows.fp';

describe('zoeFloorWorkflows.fp', () => {
  it('defines revenue workflows for all 12 floors (DEPT-01..DEPT-12)', () => {
    expect(Object.keys(ZOE_FLOOR_WORKFLOWS)).toHaveLength(12);
    for (let i = 1; i <= 12; i++) {
      const code = `DEPT-${String(i).padStart(2, '0')}`;
      const res = getFloorWorkflow(code);
      expect(res.ok).toBe(true);
      expect(res.status).toBe('READY');
      expect(res.data?.floor).toBe(i);
    }
  });

  it('dispatches a typed revenue workflow for an AMGR actor', () => {
    const res = dispatchFloorRevenueWorkflow('DEPT-01', 'ZOE-AMGR-01-01-01');
    expect(res.ok).toBe(true);
    expect(res.status).toBe('DISPATCHED');
    expect(res.data?.chain).toBe('MD-01 -> ZOE-COO-001 -> DEPT-01 -> ZOE-AMGR-01-01-01');
  });

  it('returns NOT_FOUND for an unknown department', () => {
    const res = getFloorWorkflow('DEPT-99');
    expect(res.ok).toBe(false);
    expect(res.status).toBe('NOT_FOUND');
  });
});
