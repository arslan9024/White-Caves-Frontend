import { ZOE_FLOOR_WORKFLOWS, type ZoeFloorWorkflowDef } from './zoeFloorWorkflows.constants';

export interface WorkflowActionResult<T = ZoeFloorWorkflowDef> {
  readonly ok: boolean;
  readonly status: 'READY' | 'DISPATCHED' | 'NOT_FOUND';
  readonly data?: T;
  readonly error?: string;
}

export function getFloorWorkflow(
  departmentCode: string
): WorkflowActionResult<ZoeFloorWorkflowDef> {
  const def = ZOE_FLOOR_WORKFLOWS[departmentCode];
  if (!def) {
    return { ok: false, status: 'NOT_FOUND', error: `Unknown departmentCode: ${departmentCode}` };
  }
  return { ok: true, status: 'READY', data: def };
}

export function dispatchFloorRevenueWorkflow(
  departmentCode: string,
  actorId: string
): WorkflowActionResult<{ workflow: ZoeFloorWorkflowDef; actorId: string; chain: string }> {
  const base = getFloorWorkflow(departmentCode);
  if (!base.ok || !base.data) {
    return { ok: false, status: 'NOT_FOUND', error: base.error };
  }
  return {
    ok: true,
    status: 'DISPATCHED',
    data: {
      workflow: base.data,
      actorId,
      chain: `MD-01 -> ZOE-COO-001 -> ${departmentCode} -> ${actorId}`,
    },
  };
}
