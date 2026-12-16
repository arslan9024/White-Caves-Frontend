/**
 * @file src/pages/server-status/ontology/OntologyPaginationBar.tsx
 * @description Pagination bar for 108-child manager branches and AICC-Sanctum seats (limit = 36)
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageBounds } from '../../../features/server-status/ontology/ontologySlidingWindow.fp';

export interface OntologyPaginationBarProps {
  readonly bounds: PageBounds;
  readonly hasPrev: boolean;
  readonly hasNext: boolean;
  readonly onPrevPage: () => void;
  readonly onNextPage: () => void;
}

export const OntologyPaginationBar: React.FC<OntologyPaginationBarProps> = ({
  bounds,
  hasPrev,
  hasNext,
  onPrevPage,
  onNextPage,
}) => {
  if (bounds.totalItems <= 0 || bounds.totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
      <span>
        Page {bounds.page} of {bounds.totalPages} · Showing {bounds.startIndex}–{bounds.endIndex} of{' '}
        {bounds.totalItems}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={onPrevPage}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev Page
        </button>
        <button
          type="button"
          disabled={!hasNext}
          onClick={onNextPage}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium"
        >
          Next Page
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
