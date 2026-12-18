/**
 * useLeadDedupeQueue.ts — Stateful hook for Lead Deduplication & Quarantine Review.
 * Manages pagination, tab state, and per-row in-flight mutation locks.
 * AEG-042 (< 350 lines) | AEG-041 (zero new React Context)
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../../components/Toast';
import { leadDedupeApiService } from './leadDedupeApi.service';
import type {
  DedupeCollisionClusterDto,
  DedupeQueueResponseDto,
  LeadDedupeTab,
  QuarantineAction,
} from './leadDedupe.types';

const DEFAULT_PAGE_SIZE = 25;

export interface UseLeadDedupeQueueResult {
  readonly activeTab: LeadDedupeTab;
  readonly setActiveTab: (tab: LeadDedupeTab) => void;
  readonly limit: number;
  readonly offset: number;
  readonly loading: boolean;
  readonly error: string | null;
  readonly data: DedupeQueueResponseDto | null;
  readonly inFlightIds: ReadonlySet<string>;
  readonly refresh: () => Promise<void>;
  readonly nextPage: () => void;
  readonly prevPage: () => void;
  readonly mergeCluster: (cluster: DedupeCollisionClusterDto) => Promise<void>;
  readonly resolveQuarantine: (
    leadId: string,
    action: QuarantineAction,
    overridePhone?: string
  ) => Promise<void>;
}

export function useLeadDedupeQueue(initialLimit = DEFAULT_PAGE_SIZE): UseLeadDedupeQueueResult {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<LeadDedupeTab>('clusters');
  const [limit] = useState<number>(initialLimit);
  const [offset, setOffset] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DedupeQueueResponseDto | null>(null);
  const [inFlightIds, setInFlightIds] = useState<ReadonlySet<string>>(() => new Set());
  const inFlightRef = useRef<Set<string>>(new Set());

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await leadDedupeApiService.fetchDedupeQueue({ limit, offset });
      setData(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load deduplication queue';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [limit, offset]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const acquireLock = useCallback((key: string): boolean => {
    if (inFlightRef.current.has(key)) return false;
    inFlightRef.current.add(key);
    setInFlightIds(new Set(inFlightRef.current));
    return true;
  }, []);

  const releaseLock = useCallback((key: string): void => {
    inFlightRef.current.delete(key);
    setInFlightIds(new Set(inFlightRef.current));
  }, []);

  const mergeCluster = useCallback(
    async (cluster: DedupeCollisionClusterDto): Promise<void> => {
      const lockKey = cluster.suggestedSurvivorId;
      if (!acquireLock(lockKey)) return;
      try {
        const result = await leadDedupeApiService.mergeCluster({
          survivorId: cluster.suggestedSurvivorId,
          duplicateIds: cluster.duplicateIds,
        });
        toast.success(
          `Merged ${result.mergedDuplicateIds.length} duplicate(s) for ${result.canonicalPhoneMasked} (${result.repointedRelations} relations preserved).`
        );
        setData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            duplicateCollisionTotal: Math.max(
              0,
              prev.duplicateCollisionTotal - result.mergedDuplicateIds.length
            ),
            clusters: prev.clusters.filter(
              c => c.suggestedSurvivorId !== cluster.suggestedSurvivorId
            ),
          };
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Cluster merge failed';
        toast.error(message);
      } finally {
        releaseLock(lockKey);
      }
    },
    [acquireLock, releaseLock, toast]
  );

  const resolveQuarantine = useCallback(
    async (leadId: string, action: QuarantineAction, overridePhone?: string): Promise<void> => {
      if (!acquireLock(leadId)) return;
      try {
        const result = await leadDedupeApiService.resolveQuarantine({
          leadId,
          action,
          overridePhone,
        });
        const verb = result.action === 'RECOVER' ? 'Recovered' : 'Archived';
        const suffix = result.resolvedPhoneMasked ? ` (${result.resolvedPhoneMasked})` : '';
        toast.success(`${verb} quarantined lead${suffix}.`);
        setData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            phoneQuarantinedTotal: Math.max(0, prev.phoneQuarantinedTotal - 1),
            quarantineItems: prev.quarantineItems.filter(item => item.lead.id !== leadId),
          };
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Quarantine resolution failed';
        toast.error(message);
      } finally {
        releaseLock(leadId);
      }
    },
    [acquireLock, releaseLock, toast]
  );

  const nextPage = useCallback(() => {
    setOffset(prev => prev + limit);
  }, [limit]);

  const prevPage = useCallback(() => {
    setOffset(prev => Math.max(0, prev - limit));
  }, [limit]);

  return {
    activeTab,
    setActiveTab,
    limit,
    offset,
    loading,
    error,
    data,
    inFlightIds,
    refresh: loadQueue,
    nextPage,
    prevPage,
    mergeCluster,
    resolveQuarantine,
  };
}
