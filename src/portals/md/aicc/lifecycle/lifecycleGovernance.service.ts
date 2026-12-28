/**
 * @file lifecycleGovernance.fp.ts
 * @description Pure async client helper to fetch Root-to-Leaf Lifecycle Topology (Lyra Vance - DEPT-09).
 */

import { LIFECYCLE_API_ROUTES } from './lifecycleGovernance.constants';
import type { LifecycleNode, LifecycleTopologyResult } from './lifecycleGovernance.types';

export async function fetchLifecycleTopology(baseUrl = ''): Promise<LifecycleTopologyResult> {
  const response = await fetch(`${baseUrl}${LIFECYCLE_API_ROUTES.TOPOLOGY}`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!response.ok) {
    return {
      ok: false,
      status: 'FETCH_FAILED',
      nodes: [],
      error: `HTTP ${response.status} ${response.statusText}`.trim(),
    };
  }
  const data = (await response.json()) as {
    ok?: boolean;
    status?: string;
    nodes?: LifecycleNode[];
  };
  return {
    ok: data.ok ?? true,
    status: data.status ?? 'TOPOLOGY_READY',
    nodes: data.nodes ?? [],
  };
}
