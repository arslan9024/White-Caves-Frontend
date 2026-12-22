/**
 * Contract Generator Page — Addenda & Readiness Panels (12-Way Wilkes Architecture)
 * Pure presentation panels for Step 3 (Special Addenda) and Step 4 (Signature Readiness).
 */

import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, SlidersHorizontal } from 'lucide-react';
import { CONTRACT_PAGE_COPY } from './ContractGeneratorPage.constants';
import { CONTRACT_ADDENDA_FIELDS } from './ContractGeneratorPage.data';
import { countPopulatedAddenda } from './ContractGeneratorPage.fp';
import type {
  AddendaFieldKey,
  ContractCustomizations,
  GeneratedContract,
} from './ContractGeneratorPage.types';

export const ContractAddendaPanel: React.FC<{
  customizations: ContractCustomizations;
  onChangeField: (field: AddendaFieldKey, value: string) => void;
  onBack: () => void;
  onNext: () => void;
}> = ({ customizations, onChangeField, onBack, onNext }) => (
  <section className="wc-cg-card" aria-labelledby="wc-cg-addenda-heading">
    <div className="wc-cg-card-header">
      <h2 id="wc-cg-addenda-heading" className="wc-cg-card-title font-playfair">
        <SlidersHorizontal size={18} aria-hidden="true" />
        <span>{CONTRACT_PAGE_COPY.ADDENDA_TITLE}</span>
      </h2>
    </div>
    <p className="wc-cg-card-description font-inter">{CONTRACT_PAGE_COPY.ADDENDA_SUBTITLE}</p>

    <div className="wc-cg-form-grid font-inter">
      {CONTRACT_ADDENDA_FIELDS.map(field => {
        const inputId = `wc-cg-${field.key}`;
        return (
          <div key={field.key} className="wc-cg-field">
            <label htmlFor={inputId} className="wc-cg-label">
              {field.label}
            </label>
            {field.multiline ? (
              <textarea
                id={inputId}
                className="wc-cg-textarea"
                value={customizations[field.key]}
                placeholder={field.placeholder}
                onChange={e => onChangeField(field.key, e.target.value)}
              />
            ) : (
              <input
                id={inputId}
                type="text"
                className="wc-cg-input"
                value={customizations[field.key]}
                placeholder={field.placeholder}
                onChange={e => onChangeField(field.key, e.target.value)}
              />
            )}
            <span className="wc-cg-hint">{field.hint}</span>
          </div>
        );
      })}
    </div>

    <div className="wc-cg-actions">
      <button type="button" className="wc-cg-btn wc-cg-btn-secondary font-inter" onClick={onBack}>
        <ArrowLeft size={15} aria-hidden="true" />
        <span>{CONTRACT_PAGE_COPY.BACK_TO_PREVIEW_CTA}</span>
      </button>
      <button type="button" className="wc-cg-btn wc-cg-btn-primary font-inter" onClick={onNext}>
        <span>{CONTRACT_PAGE_COPY.FINALIZE_READY_CTA}</span>
        <ArrowRight size={15} aria-hidden="true" />
      </button>
    </div>
  </section>
);

export const ContractReadyPanel: React.FC<{
  contract: GeneratedContract;
  customizations: ContractCustomizations;
  isGenerating: boolean;
  onEditAddenda: () => void;
  onRegenerate: () => void;
}> = ({ contract, customizations, isGenerating, onEditAddenda, onRegenerate }) => {
  const addendaCount = countPopulatedAddenda(customizations);

  return (
    <section className="wc-cg-card" aria-labelledby="wc-cg-ready-heading">
      <div className="wc-cg-card-header">
        <h2 id="wc-cg-ready-heading" className="wc-cg-card-title font-playfair">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{CONTRACT_PAGE_COPY.READY_TITLE}</span>
        </h2>
      </div>
      <p className="wc-cg-card-description font-inter">{CONTRACT_PAGE_COPY.READY_SUBTITLE}</p>

      <div className="wc-cg-offer-grid font-inter">
        <div className="wc-cg-metric">
          <span className="wc-cg-metric-label">Contract Number</span>
          <span className="wc-cg-metric-value">{contract.contractNumber}</span>
        </div>
        <div className="wc-cg-metric">
          <span className="wc-cg-metric-label">Template</span>
          <span className="wc-cg-metric-value">{contract.templateType}</span>
        </div>
        <div className="wc-cg-metric">
          <span className="wc-cg-metric-label">Custom Addenda Recorded</span>
          <span className="wc-cg-metric-value">{addendaCount}</span>
        </div>
      </div>

      <div className="wc-cg-actions">
        <button
          type="button"
          className="wc-cg-btn wc-cg-btn-secondary font-inter"
          onClick={onEditAddenda}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{CONTRACT_PAGE_COPY.BACK_TO_ADDENDA_CTA}</span>
        </button>
        <button
          type="button"
          className="wc-cg-btn wc-cg-btn-primary font-inter"
          onClick={onRegenerate}
          disabled={isGenerating}
          aria-busy={isGenerating}
        >
          {isGenerating ? <Loader2 size={16} className="wc-cg-spin" aria-hidden="true" /> : null}
          <span>
            {isGenerating ? CONTRACT_PAGE_COPY.GENERATING_CTA : CONTRACT_PAGE_COPY.REGENERATE_CTA}
          </span>
        </button>
      </div>
    </section>
  );
};
