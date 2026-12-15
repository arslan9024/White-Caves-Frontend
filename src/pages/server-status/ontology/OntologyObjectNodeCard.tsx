/**
 * @file src/pages/server-status/ontology/OntologyObjectNodeCard.tsx
 * @description Custom React Flow node card for the White Caves Ontology Objects Tree
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { Building2, GitBranch, FolderTree, Box, Share2 } from 'lucide-react';

export interface OntologyNodeCardData extends Record<string, unknown> {
  label: string;
  name: string;
  level: number;
  stereotype: string;
  parentCount: number;
  childCount: number;
  isShared: boolean;
  direction?: 'TB' | 'LR';
  isDimmed?: boolean;
}

export type OntologyFlowNode = Node<OntologyNodeCardData, 'ontologyNode'>;

const STEREOTYPE_STYLES: Record<string, string> = {
  ROOT: 'bg-slate-900 text-white border-red-500 ring-2 ring-red-500/30 shadow-lg',
  BRANCH: 'bg-slate-800 text-white border-slate-700 shadow-md dark:bg-slate-800',
  REGISTRY_CONTAINER:
    'bg-white text-slate-900 border-slate-300 shadow-sm dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700',
  DOMAIN_ENTITY:
    'bg-slate-50 text-slate-800 border-slate-200 shadow-sm dark:bg-slate-950 dark:text-slate-200 dark:border-slate-800',
};

function StereotypeIcon({ stereotype }: { stereotype: string }) {
  switch (stereotype) {
    case 'ROOT':
      return <Building2 className="w-4 h-4 text-red-400 shrink-0" />;
    case 'BRANCH':
      return <GitBranch className="w-4 h-4 text-red-400 shrink-0" />;
    case 'REGISTRY_CONTAINER':
      return <FolderTree className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />;
    default:
      return <Box className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
  }
}

export const OntologyObjectNodeCard: React.FC<NodeProps<OntologyFlowNode>> = ({
  data,
  selected,
}) => {
  const cardStyle = STEREOTYPE_STYLES[data.stereotype] ?? STEREOTYPE_STYLES.DOMAIN_ENTITY;
  const isRoot = data.stereotype === 'ROOT';
  const isHorizontal = data.direction === 'LR';
  const targetPos = isHorizontal ? Position.Left : Position.Top;
  const sourcePos = isHorizontal ? Position.Right : Position.Bottom;
  const relationsCount = (data.parentCount ?? 0) + (data.childCount ?? 0);

  return (
    <div
      className={`w-[260px] rounded-xl border px-3 py-2.5 transition-all ${cardStyle} ${
        data.isShared ? 'border-dashed border-red-500 border-2' : ''
      } ${selected ? 'ring-2 ring-red-500 ring-offset-2 dark:ring-offset-slate-950' : ''} ${
        data.isDimmed ? 'opacity-35' : 'opacity-100'
      }`}
    >
      {!isRoot ? (
        <Handle
          type="target"
          position={targetPos}
          className="!w-2 !h-2 !bg-slate-400 dark:!bg-slate-500 !border-0"
        />
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <StereotypeIcon stereotype={data.stereotype} />
          <span className="text-xs font-semibold truncate">{data.name}</span>
        </div>
        <span
          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
            isRoot
              ? 'bg-red-500 text-white'
              : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          L{data.level}
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[10px] opacity-75">
        <span className="uppercase tracking-wider font-medium truncate">
          {data.stereotype.replace(/_/g, ' ')}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {data.isShared ? (
            <span className="inline-flex items-center gap-0.5 text-red-500 font-semibold">
              <Share2 className="w-3 h-3" />
              DAG
            </span>
          ) : null}
          {relationsCount > 0 ? <span>{relationsCount} links</span> : null}
        </div>
      </div>

      <Handle
        type="source"
        position={sourcePos}
        className="!w-2 !h-2 !bg-slate-400 dark:!bg-slate-500 !border-0"
      />
    </div>
  );
};
