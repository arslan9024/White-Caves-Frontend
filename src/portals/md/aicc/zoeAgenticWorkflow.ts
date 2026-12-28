/**
 * zoeAgenticWorkflow.ts — Hybrid OOP Actor + Pure Functional Domain Registry
 * for AI Zoe (COO)'s 12-Department AI Employee Fleet (TURING-SUPERVISOR-CHAIN-019).
 * Keeps file strictly <350 lines per AEGIS Single-Purpose File Law (AEG-042).
 */

import { safeStorage } from '../../../utils/safeStorage';
import { ZOE_AGENT_API_ROUTES } from './zoeAgenticWorkflow.constants';

export type AgentExecutionStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

export interface SupervisorChain {
  md: 'MD-01';
  coo: 'AI-ZOE-COO';
  director: string;
  manager: string;
  assistantManager: string;
  supervisor: string;
}

export interface AgentTaskPayload {
  taskId: string;
  deptCode: string;
  action: string;
  input: Record<string, unknown>;
}

export interface AgentTaskResult {
  taskId: string;
  deptCode: string;
  actorId: string;
  actorClass: string;
  chain: SupervisorChain;
  status: AgentExecutionStatus;
  output: Record<string, unknown>;
  dispatchedAt: string;
}

export abstract class ZoeBaseActor {
  abstract readonly actorId: string;
  abstract readonly actorClass: string;
  abstract readonly deptCode: string;
  abstract readonly chain: SupervisorChain;

  abstract execute(payload: AgentTaskPayload): AgentTaskResult;

  protected buildResult(
    payload: AgentTaskPayload,
    output: Record<string, unknown>,
    status: AgentExecutionStatus = 'COMPLETED'
  ): AgentTaskResult {
    return {
      taskId: payload.taskId,
      deptCode: this.deptCode,
      actorId: this.actorId,
      actorClass: this.actorClass,
      chain: this.chain,
      status,
      output,
      dispatchedAt: new Date().toISOString(),
    };
  }
}

// Pure functional domain helpers
// @public-api
export function formatWhatsAppDispatch(phone: string, template: string): Record<string, unknown> {
  return { channel: 'WHATSAPP_10SIM', recipient: phone.trim(), template, queued: true };
}

// @public-api
export function computeEjariComplianceTag(contractMonths: number): Record<string, unknown> {
  return {
    ejariRequired: contractMonths >= 1,
    vatApplicable: false,
    complianceGate: 'DLD-EJARI-V1',
  };
}

// @public-api
export function classifyLeadIntent(source: string, score: number): Record<string, unknown> {
  return {
    source,
    tier: score >= 80 ? 'HOT' : score >= 50 ? 'WARM' : 'COLD',
    slaMinutes: score >= 80 ? 5 : 30,
  };
}

// @public-api
export function validateVaultRecord(docType: string, refId: string): Record<string, unknown> {
  return { docType, refId, immutableHash: `WC-${docType}-${refId}`, verified: true };
}

// OOP Actor Classes
// @public-api
export class LindaWhatsAppAgent extends ZoeBaseActor {
  readonly actorId = 'SUP-08-1-01-1';
  readonly actorClass = 'LindaWhatsAppAgent';
  readonly deptCode = 'DEPT-08';
  readonly chain: SupervisorChain = {
    md: 'MD-01',
    coo: 'AI-ZOE-COO',
    director: 'DIR-08',
    manager: 'MGR-08-1',
    assistantManager: 'AMGR-08-1-01',
    supervisor: 'SUP-08-1-01-1',
  };

  execute(payload: AgentTaskPayload): AgentTaskResult {
    const phone = String(payload.input.phone ?? '+971500000000');
    const template = String(payload.input.template ?? payload.action);
    return this.buildResult(payload, formatWhatsAppDispatch(phone, template));
  }
}

// @public-api
export class DaisyLeasingAgent extends ZoeBaseActor {
  readonly actorId = 'SUP-03-1-01-1';
  readonly actorClass = 'DaisyLeasingAgent';
  readonly deptCode = 'DEPT-03';
  readonly chain: SupervisorChain = {
    md: 'MD-01',
    coo: 'AI-ZOE-COO',
    director: 'DIR-03',
    manager: 'MGR-03-1',
    assistantManager: 'AMGR-03-1-01',
    supervisor: 'SUP-03-1-01-1',
  };

  execute(payload: AgentTaskPayload): AgentTaskResult {
    const months = Number(payload.input.contractMonths ?? 12);
    return this.buildResult(payload, computeEjariComplianceTag(months));
  }
}

// @public-api
export class NinaBotAgent extends ZoeBaseActor {
  readonly actorId = 'SUP-02-1-01-1';
  readonly actorClass = 'NinaBotAgent';
  readonly deptCode = 'DEPT-02';
  readonly chain: SupervisorChain = {
    md: 'MD-01',
    coo: 'AI-ZOE-COO',
    director: 'DIR-02',
    manager: 'MGR-02-1',
    assistantManager: 'AMGR-02-1-01',
    supervisor: 'SUP-02-1-01-1',
  };

  execute(payload: AgentTaskPayload): AgentTaskResult {
    const source = String(payload.input.source ?? 'PORTAL');
    const score = Number(payload.input.score ?? 75);
    return this.buildResult(payload, classifyLeadIntent(source, score));
  }
}

// @public-api
export class HenryRecordsAgent extends ZoeBaseActor {
  readonly actorId = 'SUP-11-1-01-1';
  readonly actorClass = 'HenryRecordsAgent';
  readonly deptCode = 'DEPT-11';
  readonly chain: SupervisorChain = {
    md: 'MD-01',
    coo: 'AI-ZOE-COO',
    director: 'DIR-11',
    manager: 'MGR-11-1',
    assistantManager: 'AMGR-11-1-01',
    supervisor: 'SUP-11-1-01-1',
  };

  execute(payload: AgentTaskPayload): AgentTaskResult {
    const docType = String(payload.input.docType ?? 'EID');
    const refId = String(payload.input.refId ?? payload.taskId);
    return this.buildResult(payload, validateVaultRecord(docType, refId));
  }
}

// @public-api
export const ZOE_DEPARTMENT_AGENT_REGISTRY: Record<string, ZoeBaseActor> = {
  'DEPT-02': new NinaBotAgent(),
  'DEPT-03': new DaisyLeasingAgent(),
  'DEPT-08': new LindaWhatsAppAgent(),
  'DEPT-11': new HenryRecordsAgent(),
};

// @public-api
export function dispatchZoeAgentTask(payload: AgentTaskPayload): AgentTaskResult {
  const actor = ZOE_DEPARTMENT_AGENT_REGISTRY[payload.deptCode];
  if (!actor) {
    return {
      taskId: payload.taskId,
      deptCode: payload.deptCode,
      actorId: 'UNASSIGNED',
      actorClass: 'None',
      chain: {
        md: 'MD-01',
        coo: 'AI-ZOE-COO',
        director: `DIR-${payload.deptCode.replace('DEPT-', '')}`,
        manager: 'UNASSIGNED',
        assistantManager: 'UNASSIGNED',
        supervisor: 'UNASSIGNED',
      },
      status: 'FAILED',
      output: { error: `No Zoe AI actor registered for ${payload.deptCode}` },
      dispatchedAt: new Date().toISOString(),
    };
  }
  return actor.execute(payload);
}

export interface RemoteAgentTelemetry {
  tasksExecuted: number;
  tasksFailed: number;
  avgLatencyMs: number;
  lastExecutedAt: string | null;
  activeSlots: number;
  maxConcurrentSlots: number;
}

export interface RemoteDispatchResponse {
  ok: boolean;
  result?: {
    success: boolean;
    data?: unknown;
    error?: string;
    latencyMs: number;
    attempts: number;
    taskType: string;
    executedAt: string;
    agentId: string;
  };
  telemetry?: RemoteAgentTelemetry;
  allTelemetry?: Record<string, RemoteAgentTelemetry>;
  error?: string;
}

export interface RemoteTelemetryResponse {
  ok: boolean;
  telemetry?: Record<string, RemoteAgentTelemetry>;
  timestamp?: string;
  error?: string;
}

/**
 * Builds request headers for `ZOE_AGENT_API_ROUTES` calls, attaching the stored
 * Bearer token when available in `safeStorage`.
 */
export function buildAgentAuthHeaders(includeJson = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = safeStorage.get('token')?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseAgentJson<T>(
  response: Response
): Promise<{ parsed: T | null; rawText: string }> {
  const rawText = await response.text().catch(() => '');
  if (!rawText) {
    return { parsed: null, rawText: '' };
  }
  try {
    return { parsed: JSON.parse(rawText) as T, rawText };
  } catch {
    return { parsed: null, rawText };
  }
}

/**
 * Pure async client helper to dispatch a department task to the live
 * White-Caves-Server `ZOE_AGENT_API_ROUTES.DISPATCH` endpoint.
 */
export async function dispatchRemoteAgentTask(
  deptCode: string,
  taskType: string,
  payload: Record<string, unknown> = {},
  baseUrl = ''
): Promise<RemoteDispatchResponse> {
  const response = await fetch(`${baseUrl}${ZOE_AGENT_API_ROUTES.DISPATCH}`, {
    method: 'POST',
    headers: buildAgentAuthHeaders(true),
    credentials: 'include',
    body: JSON.stringify({ deptCode, taskType, payload }),
  });
  const { parsed, rawText } = await parseAgentJson<RemoteDispatchResponse>(response);
  if (!response.ok) {
    return {
      ok: false,
      error:
        parsed?.error ??
        (rawText.trim() || `HTTP ${response.status} ${response.statusText}`.trim()),
      telemetry: parsed?.telemetry,
      allTelemetry: parsed?.allTelemetry,
    };
  }
  if (!parsed) {
    return { ok: false, error: `Invalid JSON response from ${ZOE_AGENT_API_ROUTES.DISPATCH}` };
  }
  return parsed;
}

/**
 * Pure async client helper to fetch live getTelemetry() metrics from
 * White-Caves-Server `ZOE_AGENT_API_ROUTES.TELEMETRY`.
 */
export async function fetchAgentTelemetry(baseUrl = ''): Promise<RemoteTelemetryResponse> {
  const response = await fetch(`${baseUrl}${ZOE_AGENT_API_ROUTES.TELEMETRY}`, {
    method: 'GET',
    headers: buildAgentAuthHeaders(false),
    credentials: 'include',
  });
  const { parsed, rawText } = await parseAgentJson<RemoteTelemetryResponse>(response);
  if (!response.ok) {
    return {
      ok: false,
      error:
        parsed?.error ??
        (rawText.trim() || `HTTP ${response.status} ${response.statusText}`.trim()),
    };
  }
  if (!parsed) {
    return { ok: false, error: `Invalid JSON response from ${ZOE_AGENT_API_ROUTES.TELEMETRY}` };
  }
  return {
    ok: parsed.ok ?? true,
    telemetry: parsed.telemetry ?? {},
    timestamp: parsed.timestamp,
    error: parsed.error,
  };
}
