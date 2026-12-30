// src/pages/serverStatus/leads/ServerStatusLeadsView.tsx
import React, { FC, useMemo, useState } from 'react';
import { Plus, RefreshCw, Search, Layers } from 'lucide-react';
import { SkeletonTable } from '../../../components/shared';
import { useLeadManagement } from '../../crm/hooks/useLeadManagement';
import type { Lead } from '../../crm/hooks/useLeadManagement';
import { LeadDesktopTable } from '../../crm/leadManagement/LeadDesktopTable';
import { LeadModals } from '../../crm/leadManagement/LeadModals';
import { selectActiveEntity } from '../../../utils/masterDetailSelection.fp';
import {
  LEAD_TYPE_TABS,
  LeadTypeFilter,
  deduplicateLeads,
  filterLeadsByType,
} from './leadTypeFilter.fp';
import { LeadMasterDetailInspector } from './LeadMasterDetailInspector';

const LEADS_PAGE_SIZE = 20;

export const ServerStatusLeadsView: FC = () => {
  const {
    filteredLeads,
    loading,
    error,
    search,
    statusFilter,
    sourceFilter,
    showCreateModal,
    showEditModal,
    showDeleteConfirm,
    selectedLead,
    formData,
    setFormData,
    errorMessage,
    setErrorMessage,
    openCreateModal,
    closeCreateModal,
    closeEditModal,
    closeDeleteModal,
    handleCreate,
    handleEdit,
    handleSaveEdit,
    handleDelete,
    confirmDelete,
    handleSearchChange,
    retryFetch,
    getStatusBadgeVariant,
    formatCurrency,
    formatDate,
  } = useLeadManagement();

  const [leadTypeFilter, setLeadTypeFilter] = useState<LeadTypeFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const uniqueLeads = useMemo(() => deduplicateLeads(filteredLeads), [filteredLeads]);

  const typedLeads = useMemo(
    () => filterLeadsByType(uniqueLeads, leadTypeFilter),
    [uniqueLeads, leadTypeFilter]
  );

  const totalPages = Math.max(1, Math.ceil(typedLeads.length / LEADS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLeads = useMemo(() => {
    const start = (safePage - 1) * LEADS_PAGE_SIZE;
    return typedLeads.slice(start, start + LEADS_PAGE_SIZE);
  }, [typedLeads, safePage]);

  const normalizedLeads = useMemo(
    () => typedLeads.map(lead => ({ ...lead, id: String(lead.id) })),
    [typedLeads]
  );

  const activeLead = useMemo(
    () => selectActiveEntity(normalizedLeads, selectedId),
    [normalizedLeads, selectedId]
  );

  const handleSelectLead = (lead: Lead) => {
    setSelectedId(String(lead.id));
    setMobileDrawerOpen(true);
  };

  const handleAssign = (lead: Lead, assignee: string) => {
    handleEdit({ ...lead, assigned_to: assignee });
  };

  const handleStageTransition = (lead: Lead, nextStatus: string) => {
    handleEdit({ ...lead, status: nextStatus });
  };

  const handleBatchExport = () => {
    const csvRows = [
      ['ID', 'Name', 'Email', 'Phone', 'Status', 'Assigned'].join(','),
      ...typedLeads.map(l =>
        [l.id, l.name, l.email || '', l.phone || '', l.status || '', l.assigned_to || ''].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leads-${leadTypeFilter.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header Collection Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Leads Collection</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              AEG-052 Master-Detail · {typedLeads.length} leads
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Lead
            </button>
            <button
              type="button"
              onClick={handleBatchExport}
              className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <Layers className="w-4 h-4 mr-1" /> Batch Actions
            </button>
            <button
              type="button"
              onClick={retryFetch}
              className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className="w-4 h-4 mr-1" /> Sync
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Lead Type"
          >
            {LEAD_TYPE_TABS.map(tab => {
              const active = leadTypeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setLeadTypeFilter(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={e => {
                handleSearchChange(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search leads..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* 3-Column Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          {loading ? (
            <SkeletonTable rows={6} />
          ) : (
            <LeadDesktopTable
              leads={paginatedLeads}
              search={search}
              statusFilter={statusFilter}
              sourceFilter={sourceFilter}
              selectedId={activeLead?.id ?? null}
              onSelect={handleSelectLead}
              onEdit={handleEdit}
              getStatusBadgeVariant={getStatusBadgeVariant}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
            />
          )}
          {!loading && totalPages > 1 && (
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>
                Page {safePage} of {totalPages} ({typedLeads.length} leads)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-4">
          <LeadMasterDetailInspector
            lead={activeLead}
            mode="docked"
            onEdit={handleEdit}
            onAssign={handleAssign}
            onStageTransition={handleStageTransition}
            onDelete={confirmDelete}
            getStatusBadgeVariant={getStatusBadgeVariant}
            formatCurrency={formatCurrency}
            formatDate={formatDate}
          />
        </div>
      </div>

      {mobileDrawerOpen && (
        <LeadMasterDetailInspector
          lead={activeLead}
          mode="drawer"
          onClose={() => setMobileDrawerOpen(false)}
          onEdit={handleEdit}
          onAssign={handleAssign}
          onStageTransition={handleStageTransition}
          onDelete={confirmDelete}
          getStatusBadgeVariant={getStatusBadgeVariant}
          formatCurrency={formatCurrency}
          formatDate={formatDate}
        />
      )}

      <LeadModals
        showCreateModal={showCreateModal}
        showEditModal={showEditModal}
        showDeleteConfirm={showDeleteConfirm}
        selectedLead={selectedLead}
        formData={formData}
        setFormData={setFormData}
        closeCreateModal={closeCreateModal}
        closeEditModal={closeEditModal}
        closeDeleteModal={closeDeleteModal}
        handleCreate={handleCreate}
        handleSaveEdit={handleSaveEdit}
        handleDelete={handleDelete}
        errorMessage={errorMessage}
        setErrorMessage={setErrorMessage}
        loading={loading}
      />
    </div>
  );
};
