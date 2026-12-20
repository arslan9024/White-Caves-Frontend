import { describe, expect, it } from 'vitest';
import {
  EmployeeRecord,
  filterTrackRoster,
  toEmployeeEntity,
  toEmployeeRoster,
} from './employeeRoster.fp';

const SAMPLE_EMPLOYEES: readonly EmployeeRecord[] = [
  {
    code: 'ZOE-COO-01',
    name: 'Zoe',
    workforceType: 'AI',
    track: 'TRACK_2_ZOE_BUSINESS',
    departmentCode: 'FL01_EXEC',
    roleTier: 'EXECUTIVE',
    status: 'ACTIVE',
  },
  {
    code: 'AEG-DIR-01',
    name: 'Alan Turing',
    workforceType: 'AI',
    track: 'TRACK_1_ENGINEERING',
    departmentCode: 'AEGIS_ENG',
    roleTier: 'DIRECTOR',
    status: 'ACTIVE',
  },
];

describe('employeeRoster.fp (AEG-052)', () => {
  it('wraps a single employee as Entity<EmployeeRecord> with kind SINGLE', () => {
    const zoe = toEmployeeEntity(SAMPLE_EMPLOYEES[0]);
    expect(zoe.kind).toBe('SINGLE');
    expect(zoe.id).toBe('ZOE-COO-01');
    expect(zoe.record.name).toBe('Zoe');
  });

  it('wraps a roster as EntityCollection<EmployeeRecord> and filters by track', () => {
    const roster = toEmployeeRoster(SAMPLE_EMPLOYEES);
    expect(roster.kind).toBe('COLLECTION');
    expect(roster.count).toBe(2);
    expect(roster.byId.get('AEG-DIR-01')?.name).toBe('Alan Turing');

    const zoeTrack = filterTrackRoster(roster, 'TRACK_2_ZOE_BUSINESS');
    expect(zoeTrack.count).toBe(1);
    expect(zoeTrack.items[0].code).toBe('ZOE-COO-01');
  });
});
