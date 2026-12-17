/**
 * useFacets — Fetches property facet counts (W18.1-P0-002)
 */

import { useOptimizedApi } from './api';

export interface FacetCounts {
  type: Record<string, number>;
  status: Record<string, number>;
  furnishing: { furnished: number; unfurnished: number; all: number };
  handoverStage: Record<string, number>;
  permitStatus: Record<string, number>;
  feeBand: Record<string, number>;
}

export interface UseFacetsResult {
  data: FacetCounts | null;
  loading: boolean;
  error: string | null;
}

export function useFacets(): UseFacetsResult {
  const { data, isLoading, error } = useOptimizedApi<
    { success: boolean; data: FacetCounts },
    unknown,
    FacetCounts | null
  >('/api/properties/facets', {
    debounceMs: 300,
    tags: ['properties', 'leads'],
    select: res => res.data ?? null,
  });

  return {
    data: data ?? null,
    loading: isLoading,
    error: error?.message ?? null,
  };
}
