// FILE: src/components/dashboard/AgentDashboard/useAgentDashboardData.ts
/**
 * Data Hook for Agent Dashboard
 * Fetches agent-scoped Leads, Deals (tenancy + sales), Viewings, and DH2 Inventory.
 */

import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../../../utils/authFetch';
import type { Property } from '../../../services/propertiesAPI';
import {
  filterDealsByAgent,
  filterLeadsByAgent,
  filterViewingsByAgent,
} from './AgentDashboard.fp';
import type {
  AgentDeal,
  AgentLead,
  AgentViewing,
  LeadStage,
  ViewingStatus,
} from './AgentDashboard.types';

interface UseAgentDashboardDataResult {
  leads: AgentLead[];
  deals: AgentDeal[];
  viewings: AgentViewing[];
  properties: Property[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  advanceLeadStage: (leadId: string, nextStage: LeadStage) => Promise<void>;
  updateViewingStatus: (viewingId: string, status: ViewingStatus) => Promise<void>;
}

async function safeJsonFetch<T>(url: string): Promise<T | null> {
  try {
    const res = await authFetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function useAgentDashboardData(agentId: string): UseAgentDashboardDataResult {
  const [leads, setLeads] = useState<AgentLead[]>([]);
  const [deals, setDeals] = useState<AgentDeal[]>([]);
  const [viewings, setViewings] = useState<AgentViewing[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!agentId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const [leadsRes, tenancyRes, salesRes, viewingsRes, propsRes] = await Promise.all([
        safeJsonFetch<{ leads?: AgentLead[]; data?: AgentLead[] }>(
          `/api/leads?assignedAgentId=${encodeURIComponent(agentId)}`
        ),
        safeJsonFetch<{ deals?: AgentDeal[]; data?: AgentDeal[] }>('/api/deals/tenancy'),
        safeJsonFetch<{ deals?: AgentDeal[]; data?: AgentDeal[] }>('/api/deals/sales'),
        safeJsonFetch<{ viewings?: AgentViewing[]; data?: AgentViewing[] }>(
          `/api/viewings?agentId=${encodeURIComponent(agentId)}`
        ),
        safeJsonFetch<{ properties?: Property[]; data?: Property[] }>(
          '/api/properties?pageSize=50'
        ),
      ]);

      const rawLeads = leadsRes?.leads || leadsRes?.data || [];
      setLeads(filterLeadsByAgent(rawLeads, agentId));

      const tenancyDeals = (tenancyRes?.deals || tenancyRes?.data || []).map((d) => ({
        ...d,
        pipeline: 'leasing' as const,
      }));
      const salesDeals = (salesRes?.deals || salesRes?.data || []).map((d) => ({
        ...d,
        pipeline: 'sales' as const,
      }));
      setDeals(filterDealsByAgent([...tenancyDeals, ...salesDeals], agentId));

      const rawViewings = viewingsRes?.viewings || viewingsRes?.data || [];
      setViewings(filterViewingsByAgent(rawViewings, agentId));

      const rawProps = propsRes?.properties || propsRes?.data || [];
      setProperties(rawProps);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agent workspace');
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const advanceLeadStage = useCallback(async (leadId: string, nextStage: LeadStage) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: nextStage } : l))
    );
    await authFetch(`/api/leads/${encodeURIComponent(leadId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: nextStage }),
    }).catch(() => undefined);
  }, []);

  const updateViewingStatus = useCallback(
    async (viewingId: string, status: ViewingStatus) => {
      setViewings((prev) =>
        prev.map((v) => (v.id === viewingId ? { ...v, status } : v))
      );
      await authFetch(`/api/viewings/${encodeURIComponent(viewingId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }).catch(() => undefined);
    },
    []
  );

  return {
    leads,
    deals,
    viewings,
    properties,
    loading,
    error,
    refresh,
    advanceLeadStage,
    updateViewingStatus,
  };
}
