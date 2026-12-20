import { describe, expect, it } from 'vitest';
import {
  bindEmployeeUnitAction,
  bindRosterBatchAction,
  filterTrackRoster,
  toEmployeeEntity,
  toEmployeeRoster,
  type EmployeeRecord,
} from './employeeRoster.fp';

const SAMPLE_EMPLOYEES: readonly EmployeeRecord[] = [
  {
    code: 'EMP-01',
    name: 'Zoe COO',
    workforceType: 'AI',
    track: 'TRACK_2_ZOE_BUSINESS',
    departmentCode: 'DEPT-01',
    roleTier: 'EXECUTIVE',
    status: 'ACTIVE',
  },
  {
    code: 'EMP-02',
    name: 'Claire Sinclair',
    workforceType: 'AI',
    track: 'TRACK_2_ZOE_BUSINESS',
    departmentCode: 'DEPT-05',
    roleTier: 'SUPERVISOR',
    status: 'ACTIVE',
  },
];

describe('employeeRoster.fp AEG-052 RUP Action bindings', () => {
  it('binds a single-entity RUPUnitAction', () => {
    const unitAction = bindEmployeeUnitAction('INSPECT_EMPLOYEE', target => target.record.code);
    const entity = toEmployeeEntity(SAMPLE_EMPLOYEES[0]);
    expect(unitAction.cardinality).toBe('SINGLE');
    expect(unitAction.execute(entity)).toBe('EMP-01');
  });

  it('binds a collection RUPBatchAction', () => {
    const batchAction = bindRosterBatchAction('COUNT_ROSTER', collection => collection.count);
    const roster = toEmployeeRoster(SAMPLE_EMPLOYEES);
    expect(batchAction.cardinality).toBe('COLLECTION');
    expect(batchAction.execute(roster)).toBe(2);
  });

  it('filters active AI employees by track', () => {
    const roster = toEmployeeRoster(SAMPLE_EMPLOYEES);
    const filtered = filterTrackRoster(roster, 'TRACK_2_ZOE_BUSINESS');
    expect(filtered.count).toBe(2);
  });
});
