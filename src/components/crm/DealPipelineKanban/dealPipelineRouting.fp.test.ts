import { describe, expect, it } from 'vitest';
import {
  DEAL_PIPELINE_SUPERVISOR_ROUTES,
  resolveDealPipelineSupervisor,
} from './dealPipelineRouting.fp';
import type { DealPipelineCategory } from './dealPipeline.types';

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
});
