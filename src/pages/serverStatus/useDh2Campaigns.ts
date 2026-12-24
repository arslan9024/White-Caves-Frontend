// src/pages/serverStatus/useDh2Campaigns.ts
import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../../utils/authFetch';
import { loadDh2Parts, saveDh2Parts, type Dh2CampaignPart } from './tuiCampaigns.fp';
import type { Dh2DiagnoseResponse } from './TuiCampaignResultsCard';

export function useDh2Campaigns() {
  const [parts, setParts] = useState<Dh2CampaignPart[]>(() => loadDh2Parts());
  const [apiCampaigns, setApiCampaigns] = useState<
    Array<{ id: string; name: string; status: string }>
  >([]);
  const [diagnose, setDiagnose] = useState<Dh2DiagnoseResponse | null>(null);
  const [busyPartId, setBusyPartId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string | null>(null);

  const refreshDiagnose = useCallback(async () => {
    try {
      const res = await authFetch('/api/campaigns/dh2/diagnose?parts=1,2,6,7,8,9,10');
      if (!res.ok) return;
      const json = (await res.json()) as { success?: boolean; data?: Dh2DiagnoseResponse };
      if (!json?.data) return;
      setDiagnose(json.data);
      setLastRefreshedAt(new Date().toLocaleTimeString());
      setParts(prev => {
        const next = prev.map(p => {
          const diag = json.data?.parts?.[`part${p.partNumber}`];
          if (!diag) return p;
          const mappedStatus: Dh2CampaignPart['status'] =
            diag.status === 'active'
              ? 'RUNNING'
              : diag.status === 'paused' || diag.status === 'stalled'
                ? 'PAUSED'
                : diag.queued > 0
                  ? 'READY'
                  : 'DRAFT';
          return {
            ...p,
            status: mappedStatus,
            sentCount: diag.sent,
            queuedCount: diag.queued,
            failedCount: diag.failed,
            totalCount: Math.max(p.totalCount, diag.sent + diag.queued + diag.failed),
            nextSendEta: diag.nextSendEta ?? null,
          };
        });
        saveDh2Parts(next);
        return next;
      });
    } catch (err) {
      console.warn('[useDh2Campaigns]', err);
      // ignore if endpoint unavailable
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      if (mounted) await refreshDiagnose();
      try {
        const res = await authFetch('/api/linda/campaigns');
        if (!res.ok) return;
        const json = (await res.json()) as {
          data?: Array<{ id?: string; name?: string; status?: string }>;
        };
        if (mounted && Array.isArray(json?.data)) {
          setApiCampaigns(
            json.data.map((c, i) => ({
              id: c.id || `camp-${i}`,
              name: c.name || `Campaign ${i + 1}`,
              status: c.status || 'ACTIVE',
            }))
          );
        }
      } catch (err) {
        console.warn('[useDh2Campaigns]', err);
        // ignore if endpoint unavailable
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshDiagnose]);

  const updateParts = useCallback((next: Dh2CampaignPart[]) => {
    setParts(next);
    saveDh2Parts(next);
  }, []);

  const togglePauseResume = useCallback(
    async (part: Dh2CampaignPart, overrideQuietHours = true) => {
      const nextStatus = part.status === 'RUNNING' ? 'PAUSED' : 'RUNNING';
      if (
        part.partNumber === 1 ||
        part.partNumber === 6 ||
        part.partNumber === 7 ||
        part.partNumber === 8 ||
        part.partNumber === 9 ||
        part.partNumber === 10
      ) {
        setBusyPartId(part.id);
        setActionFeedback(null);
        try {
          const endpoint =
            nextStatus === 'PAUSED'
              ? `/api/campaigns/dh2/${part.partNumber}/pause`
              : `/api/campaigns/dh2/${part.partNumber}/resume`;
          const res = await authFetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(
              nextStatus === 'RUNNING' ? { dryRun: false, overrideQuietHours, limit: 50 } : {}
            ),
          });
          if (res.ok) {
            updateParts(parts.map(p => (p.id === part.id ? { ...p, status: nextStatus } : p)));
            setActionFeedback(
              `Part ${part.partNumber} ${nextStatus === 'RUNNING' ? 'resumed' : 'paused'} via backend.`
            );
            await refreshDiagnose();
          } else {
            setActionFeedback(
              `Part ${part.partNumber} ${nextStatus.toLowerCase()} failed (${res.status}).`
            );
          }
        } catch (err) {
          console.warn('[useDh2Campaigns]', err);
          setActionFeedback(`Network error updating Part ${part.partNumber}.`);
        } finally {
          setBusyPartId(null);
        }
        return;
      }
      updateParts(parts.map(p => (p.id === part.id ? { ...p, status: nextStatus } : p)));
    },
    [parts, refreshDiagnose, updateParts]
  );

  const handleRunPart7Sync = useCallback(
    async (partId: string, overrideQuietHours = true) => {
      setBusyPartId(partId);
      setActionFeedback(null);
      try {
        const res = await authFetch('/api/campaigns/dh2/part7/analyze-and-dispatch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dryRun: false, overrideQuietHours, limit: 50 }),
        });
        if (res.ok) {
          const json = (await res.json()) as {
            data?: { extractedCount?: number; dispatchedCount?: number; messagesAnalyzed?: number };
          };
          setActionFeedback(
            `Part 7 Imran Sync: analyzed ${json.data?.messagesAnalyzed ?? 0} msgs, extracted ${json.data?.extractedCount ?? 0} owners, dispatched ${json.data?.dispatchedCount ?? 0}.`
          );
          await refreshDiagnose();
        } else {
          setActionFeedback(`Part 7 Imran Sync failed (${res.status}).`);
        }
      } catch (err) {
        console.warn('[useDh2Campaigns]', err);
        setActionFeedback('Network error running Part 7 Imran Sync.');
      } finally {
        setBusyPartId(null);
      }
    },
    [refreshDiagnose]
  );

  const handleRetryFailed = useCallback(
    async (partNumber: number, partId: string, overrideQuietHours = true) => {
      setBusyPartId(partId);
      setActionFeedback(null);
      try {
        const res = await authFetch(`/api/campaigns/dh2/${partNumber}/retry-failed`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dryRun: false, overrideQuietHours, limit: 50 }),
        });
        if (res.ok) {
          setActionFeedback(`Part ${partNumber} failed recipients re-queued.`);
          await refreshDiagnose();
        } else {
          setActionFeedback(`Part ${partNumber} retry failed (${res.status}).`);
        }
      } catch (err) {
        console.warn('[useDh2Campaigns]', err);
        setActionFeedback(`Network error retrying Part ${partNumber}.`);
      } finally {
        setBusyPartId(null);
      }
    },
    [refreshDiagnose]
  );

  const savePart = useCallback(
    async (
      editingId: string | null,
      payload: { partNumber: number; title: string; area: string; clusters: string }
    ) => {
      const nextParts = editingId
        ? parts.map(p => (p.id === editingId ? { ...p, ...payload } : p))
        : [
            ...parts,
            {
              id: `dh2-part-${Date.now()}`,
              partNumber: payload.partNumber,
              title: payload.title,
              area: payload.area || 'DAMAC Hills 2',
              clusters: payload.clusters || 'All Clusters',
              status: 'DRAFT' as const,
              sentCount: 0,
              totalCount: 100,
            },
          ].sort((a, b) => a.partNumber - b.partNumber);
      updateParts(nextParts);

      try {
        const endpoint = editingId
          ? `/api/campaigns/dh2/parts/${encodeURIComponent(editingId)}`
          : '/api/campaigns/dh2/parts';
        const res = await authFetch(endpoint, {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setActionFeedback(
          res.ok
            ? `Part ${payload.partNumber} ${editingId ? 'updated' : 'created'} and synced.`
            : `Part ${payload.partNumber} saved locally (backend returned ${res.status}).`
        );
      } catch (err) {
        console.warn('[useDh2Campaigns]', err);
        setActionFeedback(`Part ${payload.partNumber} saved locally (offline).`);
      }
    },
    [parts, updateParts]
  );

  const deletePart = useCallback(
    async (id: string) => {
      updateParts(parts.filter(p => p.id !== id));
      try {
        const res = await authFetch(`/api/campaigns/dh2/parts/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        setActionFeedback(
          res.ok
            ? 'Campaign part deleted.'
            : `Part removed locally (backend returned ${res.status}).`
        );
      } catch (err) {
        console.warn('[useDh2Campaigns]', err);
        setActionFeedback('Part removed locally (offline).');
      }
    },
    [parts, updateParts]
  );

  const bulkToggleStatus = useCallback(
    async (targetStatus: 'RUNNING' | 'PAUSED') => {
      const candidates = parts.filter(
        p => p.status !== targetStatus && (targetStatus === 'RUNNING' || p.status !== 'DRAFT')
      );
      if (candidates.length === 0) return;
      for (const part of candidates) {
        await togglePauseResume(part);
      }
    },
    [parts, togglePauseResume]
  );

  return {
    parts,
    apiCampaigns,
    diagnose,
    busyPartId,
    actionFeedback,
    lastRefreshedAt,
    refreshDiagnose,
    updateParts,
    savePart,
    deletePart,
    bulkToggleStatus,
    togglePauseResume,
    handleRunPart7Sync,
    handleRetryFailed,
  };
}
