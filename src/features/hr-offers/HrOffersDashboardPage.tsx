/**
 * HrOffersDashboardPage.tsx — Floor 3 HR Job Offer Engine Pipeline & Builder (AEG-042)
 */

import React, { useState } from 'react';
import { FileText, Plus, Send, CheckCircle2, XCircle, ShieldAlert } from 'lucide-react';
import { CommissionSlabEditor } from './CommissionSlabEditor';
import { DEFAULT_OFFER_FORM_VALUES } from './hrOffers.constants';
import type { JobOfferFormValues, JobOfferRecord, OfferTransitionAction } from './hrOffers.types';
import { OfferLetterForm } from './OfferLetterForm';
import { OfferLetterLivePreview } from './OfferLetterLivePreview';
import { OfferStatusBadge } from './OfferStatusBadge';
import {
  useCreateJobOfferMutation,
  useJobOffersList,
  useOfferPreviewMutation,
  useTransitionJobOfferMutation,
} from './useJobOffersQuery';
import './hrOffers.css';

export const HrOffersDashboardPage: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'pipeline' | 'builder'>('pipeline');
  const [formValues, setFormValues] = useState<JobOfferFormValues>(DEFAULT_OFFER_FORM_VALUES);
  const [selectedOfferId, setSelectedOfferId] = useState<string | undefined>(undefined);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [previewText, setPreviewText] = useState<string>('');
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const { data: offers = [], isLoading, error } = useJobOffersList();
  const createMutation = useCreateJobOfferMutation();
  const transitionMutation = useTransitionJobOfferMutation();
  const previewMutation = useOfferPreviewMutation();

  const handleRefreshPreview = async () => {
    try {
      const rendered = await previewMutation.mutateAsync(formValues);
      setPreviewHtml(rendered.html);
      setPreviewText(rendered.text);
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Preview failed');
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerMsg(null);
    try {
      const created = await createMutation.mutateAsync(formValues);
      setSelectedOfferId(created.id);
      setBannerMsg(`Offer ${created.offerCode} saved as DRAFT.`);
      await handleRefreshPreview();
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Failed to create draft');
    }
  };

  const handleTransition = async (offer: JobOfferRecord, action: OfferTransitionAction) => {
    setBannerMsg(null);
    try {
      await transitionMutation.mutateAsync({ id: offer.id, action });
      setBannerMsg(`Offer ${offer.offerCode} updated via ${action}.`);
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'Transition failed');
    }
  };

  return (
    <div className="hr-offers-shell">
      <header className="hr-offers-header">
        <div className="hr-offer-title-row">
          <FileText size={22} />
          <div>
            <h2>Floor 3 HR — Job Offer Letter Engine</h2>
            <p>White Caves Real Estate LLC · DEPT-03 Recruiting for Sales &amp; Leasing</p>
          </div>
        </div>
        <div className="hr-offer-actions-inline">
          <button
            type="button"
            className={`hr-offer-btn ${activeMode === 'pipeline' ? 'hr-offer-btn--primary' : 'hr-offer-btn--ghost'}`}
            onClick={() => setActiveMode('pipeline')}
          >
            Pipeline ({offers.length})
          </button>
          <button
            type="button"
            className={`hr-offer-btn ${activeMode === 'builder' ? 'hr-offer-btn--primary' : 'hr-offer-btn--ghost'}`}
            onClick={() => setActiveMode('builder')}
          >
            <Plus size={15} /> New Offer Letter
          </button>
        </div>
      </header>

      {bannerMsg && (
        <div className="hr-offer-alert hr-offer-alert--info" role="status">
          {bannerMsg}
        </div>
      )}

      {error && (
        <div className="hr-offer-alert hr-offer-alert--error" role="alert">
          {error instanceof Error ? error.message : 'Failed to load job offers'}
        </div>
      )}

      {activeMode === 'pipeline' ? (
        <section className="hr-offer-card">
          {isLoading ? (
            <div className="hr-offer-empty">Loading job offers...</div>
          ) : offers.length === 0 ? (
            <div className="hr-offer-empty">
              No employment offer letters yet. Click <strong>New Offer Letter</strong> to draft one.
            </div>
          ) : (
            <table className="hr-offer-table">
              <thead>
                <tr>
                  <th>Offer Code</th>
                  <th>Applicant</th>
                  <th>Position &amp; Hiring Dept</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {offers.map(offer => (
                  <tr key={offer.id}>
                    <td>
                      <strong>{offer.offerCode}</strong>
                    </td>
                    <td>{offer.applicantFullName}</td>
                    <td>
                      {offer.positionTitle} ({offer.hiringDepartmentCode})
                    </td>
                    <td>{String(offer.proposedJoiningDate).slice(0, 10)}</td>
                    <td>
                      <OfferStatusBadge status={offer.status} />
                    </td>
                    <td className="hr-offer-actions-inline">
                      {offer.status === 'DRAFT' && (
                        <>
                          <button
                            type="button"
                            className="hr-offer-btn hr-offer-btn--ghost"
                            onClick={() => void handleTransition(offer, 'SUBMIT_FOR_APPROVAL')}
                          >
                            <ShieldAlert size={13} /> Approval
                          </button>
                          <button
                            type="button"
                            className="hr-offer-btn hr-offer-btn--primary"
                            onClick={() => void handleTransition(offer, 'SEND')}
                          >
                            <Send size={13} /> Send
                          </button>
                        </>
                      )}
                      {offer.status === 'PENDING_APPROVAL' && (
                        <button
                          type="button"
                          className="hr-offer-btn hr-offer-btn--primary"
                          onClick={() => void handleTransition(offer, 'APPROVE')}
                        >
                          <CheckCircle2 size={13} /> Approve
                        </button>
                      )}
                      {offer.status === 'SENT' && (
                        <>
                          <button
                            type="button"
                            className="hr-offer-btn hr-offer-btn--primary"
                            onClick={() => void handleTransition(offer, 'ACCEPT')}
                          >
                            <CheckCircle2 size={13} /> Accept
                          </button>
                          <button
                            type="button"
                            className="hr-offer-btn hr-offer-btn--ghost"
                            onClick={() => void handleTransition(offer, 'DECLINE')}
                          >
                            <XCircle size={13} /> Decline
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ) : (
        <div className="hr-offers-builder-grid">
          <div className="hr-offers-builder-col">
            <OfferLetterForm
              values={formValues}
              onChange={setFormValues}
              onSubmit={e => void handleCreateDraft(e)}
              isSubmitting={createMutation.isPending}
            />
            <CommissionSlabEditor
              slabs={formValues.commissionSlabs}
              mode={formValues.commissionMode}
              onChangeSlabs={commissionSlabs =>
                setFormValues(prev => ({ ...prev, commissionSlabs }))
              }
              onChangeMode={commissionMode => setFormValues(prev => ({ ...prev, commissionMode }))}
            />
          </div>
          <div className="hr-offers-builder-col">
            <OfferLetterLivePreview
              html={previewHtml}
              text={previewText}
              selectedOfferId={selectedOfferId}
              isLoading={previewMutation.isPending}
              onRefreshPreview={() => void handleRefreshPreview()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default HrOffersDashboardPage;
