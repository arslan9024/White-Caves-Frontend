/**
 * Contract Generator Page — View Layer (12-Way Wilkes Architecture)
 * Pure presentation orchestrator delegating state to useContractGenerator.
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import AlertBanner from '../ui/AlertBanner';
import { SkeletonCard } from '../ui/Skeleton';
import { CONTRACT_PAGE_COPY } from './ContractGeneratorPage.constants';
import {
  ContractAddendaPanel,
  ContractGenStepper,
  ContractPreviewPanel,
  ContractReadyPanel,
  OfferSummaryCard,
} from './ContractGeneratorPage.panels';
import { useContractGenerator } from './useContractGenerator';
import './ContractGeneratorPage.css';

export const ContractGeneratorPageView: React.FC = () => {
  const { offerId } = useParams<{ offerId?: string }>();
  const {
    step,
    goToStep,
    contract,
    offer,
    loading,
    isGenerating,
    error,
    generateError,
    customizations,
    copied,
    fetchOffer,
    generateContract,
    updateCustomization,
    copyContractContent,
    dismissGenerateError,
  } = useContractGenerator(offerId);

  return (
    <main className="wc-cg-page">
      <header className="wc-cg-header">
        <h1 className="wc-cg-title font-playfair">{CONTRACT_PAGE_COPY.PAGE_TITLE}</h1>
        <p className="wc-cg-subtitle font-inter">{CONTRACT_PAGE_COPY.PAGE_SUBTITLE}</p>
      </header>

      <ContractGenStepper
        currentStep={step}
        contract={contract}
        onSelectStep={target => {
          void goToStep(target);
        }}
      />

      {error ? (
        <AlertBanner
          type="error"
          title={CONTRACT_PAGE_COPY.ERROR_OFFER_LOAD_TITLE}
          message={error}
          action={{
            label: CONTRACT_PAGE_COPY.RETRY_CTA,
            onClick: () => {
              void fetchOffer();
            },
          }}
        />
      ) : null}

      {generateError ? (
        <AlertBanner
          type="error"
          title={CONTRACT_PAGE_COPY.ERROR_GENERATE_TITLE}
          message={generateError}
          onDismiss={dismissGenerateError}
          action={{
            label: CONTRACT_PAGE_COPY.RETRY_CTA,
            onClick: () => {
              void generateContract();
            },
          }}
        />
      ) : null}

      {loading ? (
        <div
          className="wc-cg-card"
          role="status"
          aria-busy="true"
          aria-label={CONTRACT_PAGE_COPY.LOADING_OFFER_ARIA}
        >
          <SkeletonCard imageHeight={110} />
        </div>
      ) : (
        <OfferSummaryCard
          offer={offer}
          isGenerating={isGenerating}
          onGenerate={() => {
            void generateContract();
          }}
        />
      )}

      {step === 'customize' && contract ? (
        <ContractAddendaPanel
          customizations={customizations}
          onChangeField={updateCustomization}
          onBack={() => {
            void goToStep('review');
          }}
          onNext={() => {
            void goToStep('ready');
          }}
        />
      ) : step === 'ready' && contract ? (
        <ContractReadyPanel
          contract={contract}
          customizations={customizations}
          isGenerating={isGenerating}
          onEditAddenda={() => {
            void goToStep('customize');
          }}
          onRegenerate={() => {
            void generateContract();
          }}
        />
      ) : (
        <ContractPreviewPanel
          contract={contract}
          copied={copied}
          onCopy={() => {
            void copyContractContent();
          }}
          onProceedToAddenda={() => {
            void goToStep('customize');
          }}
        />
      )}
    </main>
  );
};

export default ContractGeneratorPageView;
