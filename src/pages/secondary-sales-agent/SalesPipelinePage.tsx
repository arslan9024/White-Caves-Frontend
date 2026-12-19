/**
 * @file src/pages/secondary-sales-agent/SalesPipelinePage.tsx
 * @description Secondary Sales 8-stage pipeline & interactive 1-9 DLD Trustee Gate orchestrator page.
 * @compliance AEG-042 (< 350 lines), whitecaves-ui-library (lucide-react, Alert/toast banner, zero alert(), zero inline styles)
 */

import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { SalesBusinessActivity } from '../../../shared/contracts/salesActivity.types';
import type {
  KycPartyRole,
  SecondarySaleDealDto,
  SecondarySaleStage,
  TrusteeChecklistItemNumber,
} from '../../../shared/contracts/secondarySales.types';
import { SalesPipelineHeader, type ActivityFilter } from './SalesPipelineHeader';
import { SecondarySalesBoard } from './SecondarySalesBoard';
import { TrusteeChecklistPanel } from './TrusteeChecklistPanel';
import {
  secondarySalesService,
  type CreateSecondarySaleDealPayload,
  type LegacySalesProperty,
  type ScheduleTrusteePayload,
  type UpdateChecklistPayload,
} from './secondarySales.service';
import './SecondarySalesPipeline.css';

interface ToastState {
  type: 'success' | 'error';
  text: string;
}

export const SalesPipelinePage: FC = () => {
  const [deals, setDeals] = useState<SecondarySaleDealDto[]>([]);
  const [properties, setProperties] = useState<LegacySalesProperty[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('ALL');
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
  }, []);

  const loadData = useCallback(async () => {
    const [legacyResult, dealsResult] = await Promise.allSettled([
      secondarySalesService.fetchLegacyProperties(),
      secondarySalesService.listDeals(),
    ]);
    if (legacyResult.status === 'fulfilled') {
      setProperties(legacyResult.value);
    }
    if (dealsResult.status === 'fulfilled') {
      setDeals(dealsResult.value);
      setSelectedDealId(prev => prev ?? dealsResult.value[0]?.id ?? null);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredDeals = useMemo(
    () =>
      activityFilter === 'ALL' ? deals : deals.filter(d => d.businessActivity === activityFilter),
    [deals, activityFilter]
  );

  const selectedDeal = useMemo(
    () => filteredDeals.find(d => d.id === selectedDealId) ?? filteredDeals[0] ?? null,
    [filteredDeals, selectedDealId]
  );

  const headerActivity: SalesBusinessActivity =
    selectedDeal?.businessActivity ??
    (activityFilter === 'ALL' ? 'SECONDARY_RESALE' : activityFilter);

  const replaceDeal = (updated: SecondarySaleDealDto) => {
    setDeals(prev => prev.map(d => (d.id === updated.id ? updated : d)));
    setSelectedDealId(updated.id);
  };

  const handleLegacyStageChange = async (id: string, newStage: string) => {
    try {
      await secondarySalesService.transitionLegacyPropertyStage(id, newStage);
      const refreshed = await secondarySalesService.fetchLegacyProperties();
      setProperties(refreshed);
    } catch {
      showToast('error', 'Error updating stage');
    }
  };

  const handleCreateDeal = async (payload: CreateSecondarySaleDealPayload) => {
    try {
      const created = await secondarySalesService.createDeal(payload);
      setDeals(prev => [created, ...prev]);
      setSelectedDealId(created.id);
      showToast('success', `Created ${created.dealNumber} (${created.supervisorName})`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create deal');
    }
  };

  const handleUpdateChecklist = async (dealId: string, payload: UpdateChecklistPayload) => {
    try {
      const updated = await secondarySalesService.updateChecklist(dealId, payload);
      replaceDeal(updated);
      showToast('success', 'Trustee checklist updated');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update checklist');
    }
  };

  const handleUploadPdf = async (
    dealId: string,
    itemNumber: TrusteeChecklistItemNumber,
    file: File
  ) => {
    try {
      const updated = await secondarySalesService.uploadChecklistPdf(dealId, itemNumber, file);
      replaceDeal(updated);
      showToast('success', `Uploaded PDF for checklist item ${itemNumber}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to upload PDF');
    }
  };

  const handleMergeKyc = async (
    dealId: string,
    partyRole: KycPartyRole,
    passportFile: File,
    emiratesIdFile: File
  ) => {
    try {
      const updated = await secondarySalesService.mergeKycPdf(
        dealId,
        partyRole,
        passportFile,
        emiratesIdFile
      );
      replaceDeal(updated);
      showToast('success', `Merged Passport + Emirates ID PDF for ${partyRole}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to merge KYC PDF');
    }
  };

  const handleClearFinance = async (dealId: string) => {
    try {
      const updated = await secondarySalesService.clearFinance(dealId, {
        vatCleared: true,
        commissionCleared: true,
      });
      replaceDeal(updated);
      showToast('success', 'Stage 7 5% VAT & commission cleared');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to clear finance');
    }
  };

  const handleScheduleTrustee = async (dealId: string, payload: ScheduleTrusteePayload) => {
    try {
      const result = await secondarySalesService.scheduleTrustee(dealId, payload);
      replaceDeal(result.deal);
      showToast(
        'success',
        result.bypassed
          ? 'Off-Plan Primary deal bypassed Trustee gate cleanly'
          : 'DLD Trustee transfer scheduled and packet dispatched'
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to schedule transfer');
    }
  };

  const handleTransitionDealStage = async (dealId: string, targetStage: SecondarySaleStage) => {
    try {
      const updated = await secondarySalesService.transitionDealStage(dealId, targetStage);
      replaceDeal(updated);
      showToast('success', `Deal transitioned to ${updated.stage}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Error updating stage');
    }
  };

  return (
    <main className="ssp-page">
      <SalesPipelineHeader
        activeActivityFilter={activityFilter}
        selectedActivity={headerActivity}
        onFilterChange={setActivityFilter}
        onCreateDeal={handleCreateDeal}
      />

      {toast && (
        <div
          className={`ssp-toast ${toast.type === 'success' ? 'ssp-toast--success' : 'ssp-toast--error'}`}
          role={toast.type === 'error' ? 'alert' : 'status'}
          data-testid="sales-pipeline-toast"
        >
          <div className="ssp-toast-content">
            {toast.type === 'success' ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <AlertTriangle size={16} aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            className="ssp-btn ssp-btn--secondary"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={selectedDeal ? 'ssp-layout-grid' : ''}>
        <SecondarySalesBoard
          deals={filteredDeals}
          selectedDealId={selectedDeal?.id ?? null}
          onSelectDeal={setSelectedDealId}
          onTransitionDealStage={handleTransitionDealStage}
          legacyProperties={properties}
          onLegacyStageChange={handleLegacyStageChange}
        />

        {selectedDeal && (
          <TrusteeChecklistPanel
            deal={selectedDeal}
            onUpdateChecklist={handleUpdateChecklist}
            onUploadPdf={handleUploadPdf}
            onMergeKyc={handleMergeKyc}
            onClearFinance={handleClearFinance}
            onScheduleTrustee={handleScheduleTrustee}
          />
        )}
      </div>
    </main>
  );
};

export default SalesPipelinePage;
