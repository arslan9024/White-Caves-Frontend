import React, { FC } from 'react';
import { ChevronRight } from 'lucide-react';
import { getSubdomainPolicy } from './subdomainOntology.fp';
import type { OntologyBranch, RoleSubdomain } from './subdomainOntology.types';

export interface OntologyBreadcrumbBarProps {
  readonly subdomain: RoleSubdomain;
  readonly branch: OntologyBranch;
  readonly actorId: string;
  readonly taskSlug: string;
}

const BRANCH_LABELS: Readonly<Record<OntologyBranch, string>> = {
  'aicc-sanctum': 'AICC-Sanctum',
  'white-caves-hq': 'White Caves HQ',
};

export const OntologyBreadcrumbBar: FC<OntologyBreadcrumbBarProps> = ({
  subdomain,
  branch,
  actorId,
  taskSlug,
}) => {
  const policy = getSubdomainPolicy(subdomain);
  const branchLabel = BRANCH_LABELS[branch];

  return (
    <nav
      aria-label="Ontology Breadcrumb"
      data-testid="ontology-breadcrumb-bar"
      className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
    >
      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white">
        {policy.role}
      </span>
      <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      <span className="text-red-500">{branchLabel}</span>
      <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      <span className="font-mono text-slate-800 dark:text-slate-200">{actorId}</span>
      <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      <span className="font-semibold text-slate-900 dark:text-white">{taskSlug}</span>
    </nav>
  );
};
