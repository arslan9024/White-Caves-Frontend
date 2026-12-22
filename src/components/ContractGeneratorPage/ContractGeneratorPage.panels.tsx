/**
 * Contract Generator Page — Panels Layer (12-Way Wilkes Architecture)
 * Pure presentation components using lucide-react icons and shared UI library primitives.
 */

import React from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import EmptyState from '../ui/EmptyState';
import { CONTRACT_PAGE_COPY } from './ContractGeneratorPage.constants';
import { CONTRACT_GEN_STEPS } from './ContractGeneratorPage.data';
import {
  deriveStepStates,
  formatOfferAmountAed,
  formatOfferDate,
  isStepAccessible,
} from './ContractGeneratorPage.fp';
import type {
  ContractGenStep,
  GeneratedContract,
  OfferPayload,
} from './ContractGeneratorPage.types';

export { ContractAddendaPanel, ContractReadyPanel } from './ContractGeneratorPage.addendaPanels';

export const ContractGenStepper: React.FC<{
  currentStep: ContractGenStep;
  contract: GeneratedContract | null;
  onSelectStep: (step: ContractGenStep) => void;
}> = ({ currentStep, contract, onSelectStep }) => {
  const stepModels = deriveStepStates(CONTRACT_GEN_STEPS, currentStep);

  return (
    <nav aria-label={CONTRACT_PAGE_COPY.STEPPER_ARIA_LABEL}>
      <ol className="wc-cg-stepper">
        {stepModels.map(stepItem => {
          const accessible = isStepAccessible(stepItem.id, contract);
          return (
            <li key={stepItem.id}>
              <button
                type="button"
                className="wc-cg-step-btn font-inter"
                data-state={stepItem.state}
                aria-current={stepItem.state === 'current' ? 'step' : undefined}
                disabled={!accessible}
                onClick={() => onSelectStep(stepItem.id)}
              >
                {stepItem.state === 'completed' ? <Check size={15} aria-hidden="true" /> : null}
                <span>{stepItem.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export const OfferSummaryCard: React.FC<{
  offer: OfferPayload | null;
  isGenerating: boolean;
  onGenerate: () => void;
}> = ({ offer, isGenerating, onGenerate }) => (
  <section className="wc-cg-card" aria-labelledby="wc-cg-offer-heading">
    <div className="wc-cg-card-header">
      <h2 id="wc-cg-offer-heading" className="wc-cg-card-title font-playfair">
        <FileText size={18} aria-hidden="true" />
        <span>{CONTRACT_PAGE_COPY.OFFER_SUMMARY_TITLE}</span>
      </h2>
    </div>

    {offer ? (
      <>
        <div className="wc-cg-offer-grid font-inter">
          <div className="wc-cg-metric">
            <span className="wc-cg-metric-label">{CONTRACT_PAGE_COPY.OFFER_AMOUNT_LABEL}</span>
            <span className="wc-cg-metric-value wc-cg-metric-value--amount">
              {formatOfferAmountAed(offer.offerAmount)}
            </span>
          </div>
          <div className="wc-cg-metric">
            <span className="wc-cg-metric-label">{CONTRACT_PAGE_COPY.PROPERTY_TARGET_LABEL}</span>
            <span className="wc-cg-metric-value">
              {offer.propertyTitle || CONTRACT_PAGE_COPY.UNNAMED_PROPERTY}
            </span>
          </div>
          <div className="wc-cg-metric">
            <span className="wc-cg-metric-label">{CONTRACT_PAGE_COPY.BUYER_LABEL}</span>
            <span className="wc-cg-metric-value">
              {offer.buyerName || CONTRACT_PAGE_COPY.UNSPECIFIED_VALUE}
            </span>
          </div>
          <div className="wc-cg-metric">
            <span className="wc-cg-metric-label">{CONTRACT_PAGE_COPY.SELLER_LABEL}</span>
            <span className="wc-cg-metric-value">
              {offer.sellerName || CONTRACT_PAGE_COPY.UNSPECIFIED_VALUE}
            </span>
          </div>
          <div className="wc-cg-metric">
            <span className="wc-cg-metric-label">{CONTRACT_PAGE_COPY.PROPERTY_ADDRESS_LABEL}</span>
            <span className="wc-cg-metric-value">
              {offer.propertyAddress || CONTRACT_PAGE_COPY.UNSPECIFIED_VALUE}
            </span>
          </div>
          <div className="wc-cg-metric">
            <span className="wc-cg-metric-label">{CONTRACT_PAGE_COPY.OFFER_DATE_LABEL}</span>
            <span className="wc-cg-metric-value">{formatOfferDate(offer.createdAt)}</span>
          </div>
        </div>

        <div className="wc-cg-actions wc-cg-actions--start">
          <button
            type="button"
            className="wc-cg-btn wc-cg-btn-primary font-inter"
            onClick={onGenerate}
            disabled={isGenerating}
            aria-busy={isGenerating}
          >
            {isGenerating ? <Loader2 size={16} className="wc-cg-spin" aria-hidden="true" /> : null}
            <span>
              {isGenerating ? CONTRACT_PAGE_COPY.GENERATING_CTA : CONTRACT_PAGE_COPY.GENERATE_CTA}
            </span>
          </button>
        </div>
      </>
    ) : (
      <EmptyState
        icon={<FileText size={28} aria-hidden="true" />}
        title={CONTRACT_PAGE_COPY.EMPTY_OFFER_TITLE}
        description={CONTRACT_PAGE_COPY.EMPTY_OFFER_DESCRIPTION}
      />
    )}
  </section>
);

export const ContractPreviewPanel: React.FC<{
  contract: GeneratedContract | null;
  copied: boolean;
  onCopy: () => void;
  onProceedToAddenda: () => void;
}> = ({ contract, copied, onCopy, onProceedToAddenda }) => (
  <section className="wc-cg-card" aria-labelledby="wc-cg-preview-heading">
    <div className="wc-cg-card-header">
      <h2 id="wc-cg-preview-heading" className="wc-cg-card-title font-playfair">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>{CONTRACT_PAGE_COPY.CONTRACT_PREVIEW_TITLE}</span>
      </h2>
      {contract ? (
        <div className="wc-cg-actions">
          <button
            type="button"
            className="wc-cg-btn wc-cg-btn-secondary font-inter"
            onClick={onCopy}
          >
            {copied ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Copy size={15} aria-hidden="true" />
            )}
            <span>
              {copied ? CONTRACT_PAGE_COPY.COPIED_CLAUSES_CTA : CONTRACT_PAGE_COPY.COPY_CLAUSES_CTA}
            </span>
          </button>
          {contract.downloadUrl ? (
            <a
              href={contract.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wc-cg-btn wc-cg-btn-secondary font-inter"
            >
              <Download size={15} aria-hidden="true" />
              <span>{CONTRACT_PAGE_COPY.DOWNLOAD_PDF_CTA}</span>
            </a>
          ) : null}
        </div>
      ) : null}
    </div>

    {contract ? (
      <>
        <div className="wc-cg-status-banner font-inter" role="status">
          <span className="wc-cg-status-lead">
            <CheckCircle2 size={17} aria-hidden="true" />
            <span>
              Contract {contract.contractNumber} compiled ({contract.templateType})
            </span>
          </span>
          <span>Status: {contract.status}</span>
        </div>

        <pre className="wc-cg-contract-pre">
          {contract.htmlContent || CONTRACT_PAGE_COPY.DEFAULT_CLAUSE_FALLBACK}
        </pre>

        <div className="wc-cg-actions">
          <button
            type="button"
            className="wc-cg-btn wc-cg-btn-primary font-inter"
            onClick={onProceedToAddenda}
          >
            <span>{CONTRACT_PAGE_COPY.PROCEED_ADDENDA_CTA}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </>
    ) : (
      <EmptyState
        icon={<ShieldCheck size={28} aria-hidden="true" />}
        title={CONTRACT_PAGE_COPY.CONTRACT_PREVIEW_EMPTY_TITLE}
        description={CONTRACT_PAGE_COPY.CONTRACT_PREVIEW_EMPTY_HINT}
      />
    )}
  </section>
);
