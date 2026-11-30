/**
 * CampaignHubLogic.logic.ts
 * Hook and API helpers for CampaignHub (fetch, CSV/sheet import, status update, Google Sheets sync, workbook export).
 */

import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../../utils/authFetch';
import type { CampaignLeadRow, CampaignLeadStatus, CampaignStream } from './CampaignHubData.data';

export interface ImportLeadInput {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status?: CampaignLeadStatus;
  notes?: string;
}

export function parseCsvToLeads(rawCsv: string): ImportLeadInput[] {
  const lines = rawCsv
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const splitRow = (line: string) => line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));

  const firstRow = splitRow(lines[0]).map(h => h.toLowerCase());
  const hasHeader = firstRow.some(h => ['name', 'email', 'phone', 'company'].includes(h));
  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines
    .map(line => {
      const cols = splitRow(line);
      if (hasHeader) {
        const get = (key: string) => {
          const idx = firstRow.indexOf(key);
          return idx >= 0 ? cols[idx] || undefined : undefined;
        };
        return {
          name: get('name') || cols[0] || 'Unnamed Lead',
          email: get('email'),
          phone: get('phone'),
          company: get('company'),
          source: get('source'),
          notes: get('notes'),
        };
      }
      return {
        name: cols[0] || 'Unnamed Lead',
        email: cols[1] || undefined,
        phone: cols[2] || undefined,
        company: cols[3] || undefined,
        notes: cols[4] || undefined,
      };
    })
    .filter(row => Boolean(row.name));
}

export function useCampaignHub(initialStream: CampaignStream = 'EMAIL_CAMPAIGN') {
  const [activeStream, setActiveStream] = useState<CampaignStream>(initialStream);
  const [leads, setLeads] = useState<CampaignLeadRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const fetchLeads = useCallback(async (stream: CampaignStream) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/campaigns/leads?stream=${encodeURIComponent(stream)}`);
      if (!res.ok) throw new Error(`Failed to load leads (${res.status})`);
      const data = await res.json();
      setLeads(Array.isArray(data?.leads) ? data.leads : Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch campaign leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeads(activeStream);
  }, [activeStream, fetchLeads]);

  const importLeads = useCallback(
    async (stream: CampaignStream, rows: ImportLeadInput[]) => {
      setBusyAction('import');
      setError(null);
      setBannerMessage(null);
      try {
        const res = await authFetch('/api/campaigns/leads/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stream, rows }),
        });
        if (!res.ok) throw new Error(`Import failed (${res.status})`);
        setBannerMessage(`Imported ${rows.length} lead(s) into ${stream}.`);
        await fetchLeads(stream);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Import failed');
        return false;
      } finally {
        setBusyAction(null);
      }
    },
    [fetchLeads]
  );

  const updateLeadStatus = useCallback(async (leadId: string, status: CampaignLeadStatus) => {
    setError(null);
    try {
      const res = await authFetch(`/api/campaigns/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`Status update failed (${res.status})`);
      setLeads(prev => prev.map(row => (row.id === leadId ? { ...row, status } : row)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update lead status');
    }
  }, []);

  const syncToGoogleSheets = useCallback(async () => {
    setBusyAction('sync');
    setError(null);
    setBannerMessage(null);
    try {
      const res = await authFetch('/api/campaigns/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stream: activeStream }),
      });
      if (!res.ok) throw new Error(`Google Sheets sync failed (${res.status})`);
      setBannerMessage('Synced all campaign streams to Google Sheets.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sheets sync failed');
    } finally {
      setBusyAction(null);
    }
  }, [activeStream]);

  const downloadWorkbook = useCallback(async () => {
    setBusyAction('export');
    setError(null);
    try {
      const res = await authFetch('/api/campaigns/export-workbook');
      if (!res.ok) throw new Error(`Workbook export failed (${res.status})`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'white-caves-campaigns.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setBannerMessage('Downloaded multi-tab Excel workbook.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Workbook download failed');
    } finally {
      setBusyAction(null);
    }
  }, []);

  return {
    activeStream,
    setActiveStream,
    leads,
    loading,
    busyAction,
    error,
    bannerMessage,
    fetchLeads,
    importLeads,
    updateLeadStatus,
    syncToGoogleSheets,
    downloadWorkbook,
  };
}
