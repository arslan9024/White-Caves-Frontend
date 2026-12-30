// src/pages/serverStatus/leads/LeadMasterDetailInspector.tsx
import React, { ComponentProps, FC, useState } from 'react';
import { Edit2, Trash2, UserCheck, ArrowRightCircle, X } from 'lucide-react';
import { Badge } from '../../../components/ui';
import { STATUS_CONFIG, SOURCE_LABELS } from '../../crm/hooks/useLeadManagement';
import type { Lead } from '../../crm/hooks/useLeadManagement';

export interface LeadMasterDetailInspectorProps {
  lead: Lead | null;
  mode: 'docked' | 'drawer';
  onClose?: () => void;
  onEdit: (lead: Lead) => void;
  onAssign: (lead: Lead, assignee: string) => void;
  onStageTransition: (lead: Lead, nextStatus: string) => void;
  onDelete: (lead: Lead) => void;
  getStatusBadgeVariant: (status: string) => ComponentProps<typeof Badge>['variant'];
  formatCurrency: (amount?: number) => string;
  formatDate: (dateStr?: string) => string;
}

const PIPELINE_STAGES = Object.keys(STATUS_CONFIG);

export const LeadMasterDetailInspector: FC<LeadMasterDetailInspectorProps> = ({
  lead,
  mode,
  onClose,
  onEdit,
  onAssign,
  onStageTransition,
  onDelete,
  getStatusBadgeVariant,
  formatCurrency,
  formatDate,
}) => {
  const [assigneeInput, setAssigneeInput] = useState('');

  const content = !lead ? (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
      Select a lead from the collection to inspect details and run unit actions.
    </div>
  ) : (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Single-Entity Inspector
          </p>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            {lead.name || 'Unnamed Lead'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lead.company || 'Independent'} ·{' '}
            {SOURCE_LABELS[lead.source || ''] || lead.source || 'Direct'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getStatusBadgeVariant(lead.status || '')} size="small">
            {STATUS_CONFIG[lead.status || '']?.label || lead.status || 'New'}
          </Badge>
          {mode === 'drawer' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 dark:border-slate-800 py-3">
        <div>
          <span className="text-slate-400 block">Email</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium break-all">
            {lead.email || '—'}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block">Phone</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">
            {lead.phone || '—'}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block">Budget</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">
            {formatCurrency(lead.budget || lead.value)}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block">Created</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">
            {formatDate(lead.created_at)}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <UserCheck className="w-3.5 h-3.5" /> Assign Agent
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={assigneeInput}
            onChange={e => setAssigneeInput(e.target.value)}
            placeholder={lead.assigned_to || 'General Pool'}
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={() => {
              if (assigneeInput.trim()) {
                onAssign(lead, assigneeInput.trim());
                setAssigneeInput('');
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            Assign
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <ArrowRightCircle className="w-3.5 h-3.5" /> Stage Transition
        </label>
        <select
          aria-label="Stage Transition"
          value={lead.status || 'new'}
          onChange={e => onStageTransition(lead, e.target.value)}
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
        >
          {PIPELINE_STAGES.map(stage => (
            <option key={stage} value={stage}>
              {STATUS_CONFIG[stage]?.label || stage}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onEdit(lead)}
          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600"
        >
          <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(lead)}
          className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40"
        >
          <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
        </button>
      </div>
    </div>
  );

  if (mode === 'drawer') {
    if (!lead) return null;
    return (
      <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs lg:hidden">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full overflow-y-auto p-4">
          {content}
        </div>
      </div>
    );
  }

  return content;
};
