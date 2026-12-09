import { describe, expect, it } from 'vitest';
import {
  generateTmsTasksForLevels0To3,
  generateTmsTasksForAllActiveSeats,
} from './tmsJobSync';

describe('TMS Job Responsibility Sync (12 tasks per active seat)', () => {
  it('generates 17,004 tasks for Levels 0-3 (1,417 active seats × 12)', () => {
    const tasks = generateTmsTasksForLevels0To3();
    expect(tasks.length).toBe(17004);
  });

  it('generates 86,988 tasks for all 7,249 active seats and skips 5,832 VACANT Level 4 slots', () => {
    const tasks = generateTmsTasksForAllActiveSeats();
    expect(tasks.length).toBe(86988);
  });
});
