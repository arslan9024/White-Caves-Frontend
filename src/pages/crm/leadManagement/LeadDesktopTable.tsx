import React, { FC } from 'react';
import { Badge, EmptyState } from '../../../components/ui';
import { Table, Th, Td, Tr } from '../styles/CrmPageStyles';
import { STATUS_CONFIG, SOURCE_LABELS } from '../hooks/useLeadManagement';
import type { Lead } from '../hooks/useLeadManagement';

export interface LeadDesktopTableProps {
  leads: Lead[];
  search: string;
  statusFilter: string;
  sourceFilter: string;
  selectedId?: string | null;
  onSelect?: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onDeleteConfirm?: (lead: Lead) => void;
  getStatusBadgeVariant: (status: string) => any;
  formatCurrency: (amount?: number) => string;
  formatDate: (dateStr?: string) => string;
}

export const LeadDesktopTable: FC<LeadDesktopTableProps> = ({
  leads,
  search,
  statusFilter,
  sourceFilter,
  selectedId = null,
  onSelect,
  onEdit,
  getStatusBadgeVariant,
  formatCurrency,
  formatDate,
}) => {
  const hasFilterActive = Boolean(search || statusFilter !== 'all' || sourceFilter !== 'all');

  return (
    <div className="mt-4 overflow-x-auto">
      <Table aria-label="Leads list">
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Score</Th>
            <Th>Company</Th>
            <Th>Status</Th>
            <Th>Source</Th>
            <Th>Budget</Th>
            <Th>Contact</Th>
            <Th>Created</Th>
            <Th>Assigned</Th>
          </tr>
        </thead>
        <tbody>
          {leads.length > 0 ? (
            leads.map((lead: Lead) => {
              const score = lead.score ?? undefined;
              const scoreVariant =
                score === undefined
                  ? undefined
                  : score >= 80
                    ? 'error'
                    : score >= 50
                      ? 'warning'
                      : 'secondary';
              const scoreEmoji =
                score === undefined ? '' : score >= 80 ? '🔥' : score >= 50 ? '⚡' : '❄️';
              const isSelected = selectedId === lead.id;
              return (
                <Tr
                  key={lead.id}
                  aria-selected={isSelected}
                  onClick={() => (onSelect ? onSelect(lead) : onEdit(lead))}
                  className={isSelected ? 'bg-red-500/10' : undefined}
                >
                  <Td className="font-medium">{lead.name || '—'}</Td>
                  <Td>
                    {score !== undefined ? (
                      <Badge variant={scoreVariant} size="small">
                        {scoreEmoji} {score}
                      </Badge>
                    ) : (
                      '—'
                    )}
                  </Td>
                  <Td>{lead.company || '—'}</Td>
                  <Td>
                    <Badge variant={getStatusBadgeVariant(lead.status || '')} size="small">
                      {STATUS_CONFIG[lead.status || '']?.label || lead.status || '—'}
                    </Badge>
                  </Td>
                  <Td>{SOURCE_LABELS[lead.source || ''] || lead.source || '—'}</Td>
                  <Td>{formatCurrency(lead.budget || lead.value)}</Td>
                  <Td>
                    <div className="text-xs">
                      {lead.email && <div>{lead.email}</div>}
                      {lead.phone && <div className="text-slate-500">{lead.phone}</div>}
                    </div>
                  </Td>
                  <Td>{formatDate(lead.created_at)}</Td>
                  <Td>
                    <Badge variant="info" size="small">
                      {lead.assigned_to || 'General Pool'}
                    </Badge>
                  </Td>
                </Tr>
              );
            })
          ) : (
            <tr>
              <Td colSpan={9}>
                <EmptyState
                  icon={hasFilterActive ? '🔎' : '🧭'}
                  title={hasFilterActive ? 'No leads match your filters' : 'No leads yet'}
                  description={
                    hasFilterActive
                      ? 'Try changing search text or resetting filters.'
                      : 'Create your first lead to start filling your pipeline.'
                  }
                />
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};
