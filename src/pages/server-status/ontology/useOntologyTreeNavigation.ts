/**
 * @file src/pages/server-status/ontology/useOntologyTreeNavigation.ts
 * @description State, paginated fetching, and keyboard level navigation for OntologyObjectsPage
 * @compliance AEG-042 (< 350 lines), AEG-043-P (Public Privacy Law)
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PAGE_LIMIT,
  type DepthWindowSize,
  type OntologyBranchFilter,
  type PageBounds,
} from '../../../features/server-status/ontology/ontologySlidingWindow.fp';
import type { OntologyLayoutDirection } from '../../../features/server-status/ontology/ontologyGraphLayout.fp';
import {
  fetchPaginatedOntologyNodes,
  type OntologyAncestor,
} from '../../../features/server-status/ontology/ontologyNodes.service';
import { fetchOntologyObjects, type OntologyObjectNode } from '../../../utils/ontologyApi.fp';
import { WHITE_CAVES_MASTER_TREE } from '../../../../shared/domain/whiteCavesMasterTree.constants';

export function useOntologyTreeNavigation() {
  const [branchFilter, setBranchFilter] = useState<OntologyBranchFilter>('ALL');
  const [depthWindow, setDepthWindow] = useState<DepthWindowSize>(3);
  const [direction, setDirection] = useState<OntologyLayoutDirection>('TB');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [rootParentId, setRootParentId] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [cursor, setCursor] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [prevCursor, setPrevCursor] = useState<string | null>(null);
  const [totalChildren, setTotalChildren] = useState<number>(0);
  const [ancestors, setAncestors] = useState<readonly OntologyAncestor[]>([]);
  const [objects, setObjects] = useState<OntologyObjectNode[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.allSettled([
      fetchOntologyObjects(),
      fetchPaginatedOntologyNodes({
        parentId: rootParentId,
        branch: branchFilter,
        cursor,
        limit: DEFAULT_PAGE_LIMIT,
        q: searchQuery,
      }),
    ]).then(([objectsRes, nodesRes]) => {
      if (!active) return;

      if (objectsRes.status === 'fulfilled' && objectsRes.value.length > 0) {
        setObjects(objectsRes.value);
      } else if (objectsRes.status === 'rejected') {
        setError(
          objectsRes.reason instanceof Error
            ? objectsRes.reason.message
            : 'Failed to load ontology objects'
        );
      }

      if (nodesRes.status === 'fulfilled') {
        setNextCursor(nodesRes.value.nextCursor);
        setPrevCursor(nodesRes.value.prevCursor);
        setTotalChildren(nodesRes.value.totalChildren);
        setAncestors(nodesRes.value.ancestors);
      }

      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [branchFilter, cursor, rootParentId, searchQuery]);

  const activeSource = useMemo(
    () => (objects.length > 0 ? objects : WHITE_CAVES_MASTER_TREE),
    [objects]
  );

  const canStepUp = rootParentId !== null || ancestors.length > 0;

  const handleStepUp = useCallback(() => {
    if (ancestors.length > 1) {
      const parent = ancestors[ancestors.length - 2];
      setRootParentId(parent.id);
      setPage(1);
      setCursor(null);
      return;
    }
    setRootParentId(null);
    setPage(1);
    setCursor(null);
  }, [ancestors]);

  const handleResetRoot = useCallback(() => {
    setRootParentId(null);
    setSelectedNodeId(null);
    setPage(1);
    setCursor(null);
  }, []);

  const handleSelectAncestor = useCallback((id: string) => {
    setRootParentId(id);
    setPage(1);
    setCursor(null);
  }, []);

  const handlePrevPage = useCallback(() => {
    if (!prevCursor) return;
    setCursor(prevCursor);
    setPage(p => Math.max(1, p - 1));
  }, [prevCursor]);

  const handleNextPage = useCallback(() => {
    if (!nextCursor) return;
    setCursor(nextCursor);
    setPage(p => p + 1);
  }, [nextCursor]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'Escape') {
        setSelectedNodeId(null);
      } else if (e.key === 'ArrowUp' && canStepUp) {
        e.preventDefault();
        handleStepUp();
      } else if (e.key === 'ArrowLeft' && prevCursor) {
        e.preventDefault();
        handlePrevPage();
      } else if (e.key === 'ArrowRight' && nextCursor) {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === 'ArrowDown' && selectedNodeId) {
        e.preventDefault();
        setRootParentId(selectedNodeId);
        setPage(1);
        setCursor(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    canStepUp,
    handleNextPage,
    handlePrevPage,
    handleStepUp,
    nextCursor,
    prevCursor,
    selectedNodeId,
  ]);

  const bounds: PageBounds = useMemo(() => {
    const totalItems = totalChildren;
    const totalPages = Math.max(1, Math.ceil(totalItems / DEFAULT_PAGE_LIMIT));
    const startIndex = totalItems === 0 ? 0 : (page - 1) * DEFAULT_PAGE_LIMIT + 1;
    const endIndex = Math.min(totalItems, page * DEFAULT_PAGE_LIMIT);
    return { page, totalPages, startIndex, endIndex, totalItems };
  }, [page, totalChildren]);

  return {
    branchFilter,
    setBranchFilter,
    depthWindow,
    setDepthWindow,
    direction,
    setDirection,
    searchQuery,
    setSearchQuery,
    activeSource,
    selectedNodeId,
    setSelectedNodeId,
    loading,
    error,
    ancestors,
    canStepUp,
    handleStepUp,
    handleResetRoot,
    handleSelectAncestor,
    bounds,
    hasPrev: Boolean(prevCursor),
    hasNext: Boolean(nextCursor),
    handlePrevPage,
    handleNextPage,
  };
}
