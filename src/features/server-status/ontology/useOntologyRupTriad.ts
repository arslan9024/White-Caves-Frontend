/**
 * @file src/features/server-status/ontology/useOntologyRupTriad.ts
 * @description Reusable hook for ?focusNode= URL sync, Show RUP Relations toggle, and 30s TTL triad fetching.
 * @governance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP), AEG-003 (No new Contexts)
 */

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { RupTriadResponse } from '../../../../shared/contracts/ontologyRelation.contract';
import { fetchRupTriadCached } from '../../../utils/ontologyRelationsCache.fp';

// @public-api
export function useOntologyRupTriad() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusNodeParam = searchParams.get('focusNode');

  const [showRupRelations, setShowRupRelations] = useState<boolean>(Boolean(focusNodeParam));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(focusNodeParam);
  const [triad, setTriad] = useState<RupTriadResponse | null>(null);
  const [isLoadingTriad, setIsLoadingTriad] = useState<boolean>(false);

  useEffect(() => {
    if (focusNodeParam) {
      setSelectedNodeId(focusNodeParam);
      setShowRupRelations(true);
    }
  }, [focusNodeParam]);

  useEffect(() => {
    if (!showRupRelations || !selectedNodeId) {
      setTriad(null);
      return;
    }

    let cancelled = false;
    setIsLoadingTriad(true);
    void fetchRupTriadCached(selectedNodeId).then(result => {
      if (!cancelled) {
        setTriad(result);
        setIsLoadingTriad(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [showRupRelations, selectedNodeId]);

  const selectNodeForRup = useCallback(
    (nodeId: string) => {
      setSelectedNodeId(nodeId);
      setShowRupRelations(true);
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          next.set('focusNode', nodeId);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const toggleRupRelations = useCallback(() => {
    setShowRupRelations(prev => !prev);
  }, []);

  const closeRupDrawer = useCallback(() => {
    setSelectedNodeId(null);
    setTriad(null);
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev);
        next.delete('focusNode');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    focusNodeId: selectedNodeId,
    showRupRelations,
    triad,
    isLoadingTriad,
    selectNodeForRup,
    toggleRupRelations,
    closeRupDrawer,
  };
}
