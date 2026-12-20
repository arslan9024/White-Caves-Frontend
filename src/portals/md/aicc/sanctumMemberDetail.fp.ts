import { SANCTUM_CANONICAL_ROSTER } from './roster/sanctumRoster.data';
import type { SanctumEmployee } from './roster/sanctumRoster.fp';
import type { LiveDelegationEvent } from './Logic.logic';

export interface MemberOntologyTriad {
  readonly object: string;
  readonly actor: string;
  readonly action: string;
}

export interface SanctumMemberTask {
  readonly id: string;
  readonly title: string;
  readonly status: 'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED';
  readonly sla: string;
}

export interface SanctumMemberProfile {
  readonly employee: SanctumEmployee;
  readonly ontology: MemberOntologyTriad;
  readonly reportingChain: readonly string[];
  readonly liveWorkings: string;
  readonly tasks: readonly SanctumMemberTask[];
}

function buildOntologyTriad(emp: SanctumEmployee): MemberOntologyTriad {
  if (emp.tier === 'COO') {
    return {
      object: 'White Caves 12-Department Real Estate Operations',
      actor: `${emp.name} (${emp.id})`,
      action: 'Orchestrate 1-12-108 operational mesh & report to MD Arslan Malik',
    };
  }
  if (emp.tier === 'DIRECTOR') {
    return {
      object: `${emp.departmentName} (${emp.departmentCode})`,
      actor: `${emp.name} (${emp.id})`,
      action: `Direct Floor ${emp.floor} department KPIs, 9 Managers & SLA compliance`,
    };
  }
  return {
    object: `${emp.departmentName} · Division Operations`,
    actor: `${emp.name} (${emp.id})`,
    action: `Execute ${emp.roleTitle} workflows & supervise 12 Assistant Managers`,
  };
}

function buildReportingChain(emp: SanctumEmployee): readonly string[] {
  if (emp.tier === 'COO') {
    return ['Arslan Malik (MD)', `${emp.name} (${emp.id})`];
  }
  const parent = emp.reportsToId
    ? SANCTUM_CANONICAL_ROSTER.find(e => e.id === emp.reportsToId)
    : undefined;
  if (emp.tier === 'DIRECTOR') {
    return ['Arslan Malik (MD)', 'AI Zoe (COO)', `${emp.name} (${emp.id})`];
  }
  return [
    'Arslan Malik (MD)',
    'AI Zoe (COO)',
    parent ? `${parent.name} (${parent.id})` : `${emp.departmentCode} Director`,
    `${emp.name} (${emp.id})`,
  ];
}

function buildMemberTasks(
  emp: SanctumEmployee,
  delegations: readonly LiveDelegationEvent[]
): readonly SanctumMemberTask[] {
  const nameLower = emp.firstName.toLowerCase();
  const matched = delegations
    .filter(
      d =>
        d.targetAgent.toLowerCase().includes(nameLower) ||
        d.chain.some(c => c.toLowerCase().includes(nameLower))
    )
    .map(d => ({
      id: d.taskId,
      title: `${d.role} — ${d.targetAgent}`,
      status: (d.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS') as
        'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED',
      sla: d.startedAt,
    }));

  if (matched.length > 0) return matched;

  return [
    {
      id: `OPS-${emp.departmentCode}-${emp.id.slice(-3).toUpperCase()}`,
      title: `${emp.roleTitle} — Live Telemetry & SLA Monitoring`,
      status: 'ACTIVE',
      sla: '15m SLA',
    },
    {
      id: `SYNC-${emp.departmentCode}-TMS`,
      title: `Synchronize ${emp.departmentName} DMS/TMS task ledger`,
      status: 'IN_PROGRESS',
      sla: 'Continuous',
    },
  ];
}

export function resolveSanctumMemberProfile(
  memberId: string | null,
  delegations: readonly LiveDelegationEvent[] = []
): SanctumMemberProfile | null {
  if (!memberId) return null;
  const normalized = memberId.trim().toLowerCase();
  if (!normalized) return null;

  const employee = SANCTUM_CANONICAL_ROSTER.find(
    emp => emp.id.toLowerCase() === normalized || emp.name.toLowerCase() === normalized
  );
  if (!employee) return null;

  return {
    employee,
    ontology: buildOntologyTriad(employee),
    reportingChain: buildReportingChain(employee),
    liveWorkings: `Online on Floor ${employee.floor} (${employee.departmentCode}) · ${employee.roleTitle}`,
    tasks: buildMemberTasks(employee, delegations),
  };
}
