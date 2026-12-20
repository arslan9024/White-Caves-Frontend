import {
  Entity,
  EntityCollection,
  toEntity,
  toEntityCollection,
} from '../../../../../shared/types/cardinality.fp';

export type WorkforceType = 'HUMAN' | 'AI';
export type AgentTrack = 'EXECUTIVE_COUNCIL' | 'TRACK_1_ENGINEERING' | 'TRACK_2_ZOE_BUSINESS';
export type RoleTier = 'EXECUTIVE' | 'DIRECTOR' | 'MANAGER' | 'ASSISTANT_MANAGER' | 'SUPERVISOR';
export type SlotStatus = 'ACTIVE' | 'VACANT';

export interface EmployeeRecord {
  readonly code: string;
  readonly name: string;
  readonly workforceType: WorkforceType;
  readonly track: AgentTrack | null;
  readonly departmentCode: string;
  readonly roleTier: RoleTier;
  readonly status: SlotStatus;
}

/** Instantiate one agent/employee as a single Entity<EmployeeRecord>. */
export function toEmployeeEntity(employee: EmployeeRecord): Entity<EmployeeRecord, string> {
  return toEntity(employee.code, employee);
}

/** Instantiate a floor/department/track roster as an EntityCollection<EmployeeRecord>. */
export function toEmployeeRoster(
  employees: readonly EmployeeRecord[]
): EntityCollection<EmployeeRecord, string> {
  return toEntityCollection(employees, e => e.code);
}

/** Pure FP filter for active AI employees on a given track. */
export function filterTrackRoster(
  roster: EntityCollection<EmployeeRecord, string>,
  track: AgentTrack
): EntityCollection<EmployeeRecord, string> {
  const filtered = roster.items.filter(
    e => e.workforceType === 'AI' && e.track === track && e.status === 'ACTIVE'
  );
  return toEmployeeRoster(filtered);
}
