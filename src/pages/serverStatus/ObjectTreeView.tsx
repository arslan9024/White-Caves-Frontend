// src/pages/serverStatus/ObjectTreeView.tsx
import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, FolderTree, Layers, Search } from 'lucide-react';
import {
  WHITE_CAVES_OBJECT_TREE,
  listAllDiscoveredObjects,
} from '../../../shared/domain/whiteCavesObjectTree.data';

interface ObjectTreeNodeData {
  n: string;
  c: string;
  s: string;
  k: ObjectTreeNodeData[];
}

const matchesQuery = (node: ObjectTreeNodeData, query: string): boolean => {
  if (!query) return true;
  const q = query.toLowerCase();
  if (
    node.n.toLowerCase().includes(q) ||
    node.c.toLowerCase().includes(q) ||
    node.s.toLowerCase().includes(q)
  ) {
    return true;
  }
  return node.k.some(child => matchesQuery(child, q));
};

const TreeNodeRow: React.FC<{
  node: ObjectTreeNodeData;
  path: string;
  depth: number;
  expandedPaths: Set<string>;
  onToggle: (path: string) => void;
  query: string;
}> = ({ node, path, depth, expandedPaths, onToggle, query }) => {
  const visibleChildren = useMemo(
    () => node.k.filter(child => matchesQuery(child, query)),
    [node.k, query]
  );
  const hasChildren = visibleChildren.length > 0;
  const isExpanded = query.length > 0 || expandedPaths.has(path);

  return (
    <div className="select-none">
      <div className="flex items-start gap-2 rounded-md px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors">
        <button
          type="button"
          onClick={() => hasChildren && onToggle(path)}
          disabled={!hasChildren}
          aria-label={isExpanded ? `Collapse ${node.n}` : `Expand ${node.n}`}
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 disabled:opacity-30"
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )
          ) : (
            <Layers className="h-3.5 w-3.5 text-slate-400" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {node.n}
            </span>
            <span className="inline-flex items-center rounded bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {node.c}
            </span>
            {hasChildren && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                ({visibleChildren.length})
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-400">
            {node.s}
          </p>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="ml-5 border-l border-slate-200 dark:border-slate-800 pl-3">
          {visibleChildren.map(child => {
            const childPath = `${path}.${child.n}`;
            return (
              <TreeNodeRow
                key={childPath}
                node={child}
                path={childPath}
                depth={depth + 1}
                expandedPaths={expandedPaths}
                onToggle={onToggle}
                query={query}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ObjectTreeView: React.FC = () => {
  const rootNode = WHITE_CAVES_OBJECT_TREE as unknown as ObjectTreeNodeData;
  const allObjects = useMemo(() => listAllDiscoveredObjects(), []);
  const [query, setQuery] = useState('');
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => new Set(['WhiteCaves']));

  const allExpandablePaths = useMemo(() => {
    const paths: string[] = [];
    const collect = (node: ObjectTreeNodeData, path: string): void => {
      if (node.k.length > 0) {
        paths.push(path);
        for (const child of node.k) {
          collect(child, `${path}.${child.n}`);
        }
      }
    };
    collect(rootNode, 'WhiteCaves');
    return paths;
  }, [rootNode]);

  const handleToggle = (path: string): void => {
    setExpandedPaths(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-[#EF4444]">
            <FolderTree className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Discovered Object Tree (SSOT)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {allObjects.length} objects registered across White Caves Real Estate LLC
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Filter objects, categories..."
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#EF4444] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setExpandedPaths(new Set(allExpandablePaths))}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => setExpandedPaths(new Set(['WhiteCaves']))}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <TreeNodeRow
          node={rootNode}
          path="WhiteCaves"
          depth={0}
          expandedPaths={expandedPaths}
          onToggle={handleToggle}
          query={query.trim()}
        />
      </div>
    </section>
  );
};
