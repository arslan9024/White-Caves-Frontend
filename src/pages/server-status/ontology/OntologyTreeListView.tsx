/**
 * @file src/pages/server-status/ontology/OntologyTreeListView.tsx
 * @description Collapsible folder-style tree view for White Caves Ontology Objects
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Building2,
  GitBranch,
  FolderTree,
  Box,
  Share2,
} from 'lucide-react';
import type { DomainTreeNode } from '../../../../shared/domain/whiteCavesMasterTree.types';
import type { OntologyBranchFilter } from '../../../utils/ontologyTreeLayout.fp';

export type OntologyTreeItem = Pick<
  DomainTreeNode,
  'id' | 'name' | 'level' | 'stereotype' | 'parentIds' | 'childIds'
>;

interface OntologyTreeListViewProps {
  items: readonly OntologyTreeItem[];
  branchFilter: OntologyBranchFilter;
  maxLevel: number;
  searchQuery: string;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
}

function NodeIcon({ stereotype }: { stereotype: string }) {
  switch (stereotype) {
    case 'ROOT':
      return <Building2 className="w-4 h-4 text-red-500 shrink-0" />;
    case 'BRANCH':
      return <GitBranch className="w-4 h-4 text-red-400 shrink-0" />;
    case 'REGISTRY_CONTAINER':
      return <FolderTree className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />;
    default:
      return <Box className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
  }
}

export const OntologyTreeListView: React.FC<OntologyTreeListViewProps> = ({
  items,
  branchFilter,
  maxLevel,
  searchQuery,
  selectedNodeId,
  onSelectNode,
}) => {
  const visibleItems = useMemo(
    () =>
      items.filter(node => {
        if (node.level > maxLevel) return false;
        if (branchFilter === 'THE_HUB') {
          return node.id !== 'AICC_SANCTUM' && node.id !== 'SOVEREIGN_COUNCIL';
        }
        if (branchFilter === 'AICC_SANCTUM') {
          return node.id !== 'THE_HUB' && node.id !== 'FLOOR_13_EXEC';
        }
        return true;
      }),
    [items, branchFilter, maxLevel]
  );

  const nodeMap = useMemo(() => {
    const map = new Map<string, OntologyTreeItem>();
    for (const item of visibleItems) {
      map.set(item.id, item);
    }
    return map;
  }, [visibleItems]);

  const rootNodes = useMemo(
    () => visibleItems.filter(n => n.level === 0 || n.parentIds.length === 0),
    [visibleItems]
  );

  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(visibleItems.filter(n => n.level <= 1).map(n => n.id))
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(visibleItems.map(n => n.id)));
  const collapseAll = () => setExpandedIds(new Set());

  const renderNode = (node: OntologyTreeItem, depth: number, pathKey: string): React.ReactNode => {
    const visibleChildren = node.childIds
      .map(cid => nodeMap.get(cid))
      .filter((c): c is OntologyTreeItem => Boolean(c));
    const hasChildren = visibleChildren.length > 0;
    const isExpanded = expandedIds.has(node.id) || Boolean(normalizedQuery);
    const isSelected = selectedNodeId === node.id;
    const isShared = node.parentIds.length > 1;
    const matchesQuery =
      !normalizedQuery ||
      node.name.toLowerCase().includes(normalizedQuery) ||
      node.id.toLowerCase().includes(normalizedQuery) ||
      node.stereotype.toLowerCase().includes(normalizedQuery);

    return (
      <div key={pathKey} className="select-none">
        <div
          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
            isSelected
              ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 ring-1 ring-red-500/40'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
          } ${!matchesQuery ? 'opacity-40' : 'opacity-100'}`}
          onClick={() => onSelectNode(node.id)}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            {hasChildren ? (
              <button
                type="button"
                aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
                onClick={e => {
                  e.stopPropagation();
                  toggleExpand(node.id);
                }}
                className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
            ) : (
              <span className="w-4.5 inline-block shrink-0" />
            )}
            <NodeIcon stereotype={node.stereotype} />
            <span className="font-semibold truncate">{node.name}</span>
            <span className="text-[10px] font-mono text-slate-400 truncate hidden sm:inline">
              {node.id}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isShared ? (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-500">
                <Share2 className="w-3 h-3" />
                DAG
              </span>
            ) : null}
            {hasChildren ? (
              <span className="text-[10px] text-slate-400">{visibleChildren.length}</span>
            ) : null}
            <span className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              L{node.level}
            </span>
          </div>
        </div>

        {hasChildren && isExpanded ? (
          <div className="ml-5 pl-3 border-l border-slate-200 dark:border-slate-800 mt-0.5 flex flex-col gap-0.5">
            {visibleChildren.map(child => renderNode(child, depth + 1, `${pathKey}->${child.id}`))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Hierarchy Tree ({visibleItems.length} objects)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
        {rootNodes.length === 0 ? (
          <div className="text-xs text-slate-400 p-4">
            No root objects match the current filter.
          </div>
        ) : (
          rootNodes.map(root => renderNode(root, 0, root.id))
        )}
      </div>
    </div>
  );
};
