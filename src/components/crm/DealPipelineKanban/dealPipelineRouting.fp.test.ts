import { describe, expect, it } from 'vitest';
import {
  buildTmsHandoffTasksForStage,
  DEAL_PIPELINE_SUPERVISOR_ROUTES,
  getPipelineChecklistForCategory,
  resolveDealPipelineSupervisor,
  resolveTmsSlaEscalationTarget,
} from './dealPipelineRouting.fp';
import type { DealPipelineCategory, PipelineDeal } from './dealPipeline.types';

describe('dealPipelineRouting.fp', () => {
  it('resolves all 9 DEPT-05 real estate pipeline categories to unique supervisors', () => {
    const categories = Object.keys(DEAL_PIPELINE_SUPERVISOR_ROUTES) as DealPipelineCategory[];
    expect(categories).toHaveLength(9);

    const supervisorIds = new Set<string>();
    for (const category of categories) {
      const result = resolveDealPipelineSupervisor(category);
      expect(result.ok).toBe(true);
      expect(result.status).toBe('RESOLVED');
      expect(result.data?.departmentCode).toBe('DEPT-05');
      expect(result.data?.directorId).toBe('ZOE-DIR-05');
      if (result.data) {
        supervisorIds.add(result.data.supervisorId);
      }
    }
    expect(supervisorIds.size).toBe(9);
  });

  it('returns NOT_FOUND for an unknown pipeline category', () => {
    const result = resolveDealPipelineSupervisor('UNKNOWN_PIPELINE' as DealPipelineCategory);
    expect(result.ok).toBe(false);
    expect(result.status).toBe('NOT_FOUND');
    expect(result.error).toContain('Unknown pipeline category');
  });

  it('generates cross-department TMS handoff tasks on negotiation and closed_won', () => {
    const deal: PipelineDeal = {
      id: 'deal-901',
      title: 'Marina Gate 2BR',
      clientName: 'Tariq Al-Mansoor',
      propertyTitle: 'Marina Gate Tower 1',
      valueAed: 3200000,
      stage: 'negotiation',
      agentName: 'Layla Al-Mansoor',
      pipelineCategory: 'PRIMARY_OFF_PLAN_RESIDENTIAL',
      updatedAt: '2026-12-31T00:00:00.000Z',
    };
    const res = buildTmsHandoffTasksForStage(deal, 'negotiation');
    expect(res.ok).toBe(true);
    expect(res.status).toBe('GENERATED');
    expect(res.tasks).toHaveLength(2);
    expect(res.tasks.map(t => t.departmentCode)).toEqual(['DEPT-10', 'DEPT-11']);

    const skipped = buildTmsHandoffTasksForStage(deal, 'viewing');
    expect(skipped.status).toBe('SKIPPED');
    expect(skipped.tasks).toHaveLength(0);
  });

  it('escalates SLA breaches through AMGR -> MGR -> DIR', () => {
    const l1 = resolveTmsSlaEscalationTarget('PRIMARY_OFF_PLAN_RESIDENTIAL', 1);
    const l2 = resolveTmsSlaEscalationTarget('PRIMARY_OFF_PLAN_RESIDENTIAL', 2);
    const l3 = resolveTmsSlaEscalationTarget('PRIMARY_OFF_PLAN_RESIDENTIAL', 3);

    expect(l1.targetId).toBe('ZOE-AMGR-05-01');
    expect(l2.targetId).toBe('ZOE-MGR-05-01');
    expect(l3.targetId).toBe('ZOE-DIR-05');
  });

  it('returns statutory checklist items for all 9 pipelines and NOT_FOUND for unknown', () => {
    const categories = Object.keys(DEAL_PIPELINE_SUPERVISOR_ROUTES) as DealPipelineCategory[];
    for (const category of categories) {
      const res = getPipelineChecklistForCategory(category);
      expect(res.ok).toBe(true);
      expect(res.status).toBe('FOUND');
      expect(res.items.length).toBeGreaterThan(0);
    }
    const unknown = getPipelineChecklistForCategory('UNKNOWN' as DealPipelineCategory);
    expect(unknown.ok).toBe(false);
    expect(unknown.status).toBe('NOT_FOUND');
    expect(unknown.items).toHaveLength(0);
  });
});
