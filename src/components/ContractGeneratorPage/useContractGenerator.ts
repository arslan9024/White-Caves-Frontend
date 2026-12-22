/**
 * Contract Generator Page — Hook Layer (12-Way Wilkes Architecture)
 * React hook orchestrating offer loading, Form F compilation, addenda edits, and clipboard state.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  CONTRACT_COPY_RESET_MS,
  CONTRACT_PAGE_COPY,
  CONTRACT_RESULT_STATUS,
} from './ContractGeneratorPage.constants';
import { DEFAULT_CONTRACT_CUSTOMIZATIONS } from './ContractGeneratorPage.data';
import { isStepAccessible } from './ContractGeneratorPage.fp';
import { contractGeneratorService } from './ContractGeneratorPage.service';
import type {
  AddendaFieldKey,
  ContractCustomizations,
  ContractGenStep,
  ContractServiceResult,
  GeneratedContract,
  OfferPayload,
} from './ContractGeneratorPage.types';

export function useContractGenerator(offerId?: string) {
  const [step, setStep] = useState<ContractGenStep>('preview');
  const [contract, setContract] = useState<GeneratedContract | null>(null);
  const [offer, setOffer] = useState<OfferPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(offerId));
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [customizations, setCustomizations] = useState<ContractCustomizations>(
    DEFAULT_CONTRACT_CUSTOMIZATIONS
  );
  const [copied, setCopied] = useState<boolean>(false);

  const fetchOffer = useCallback(async (): Promise<ContractServiceResult<OfferPayload>> => {
    if (!offerId) {
      setOffer(null);
      setError(null);
      setLoading(false);
      return {
        ok: false,
        status: CONTRACT_RESULT_STATUS.MISSING_OFFER_ID,
      };
    }

    setLoading(true);
    setError(null);
    const result = await contractGeneratorService.fetchOfferById(offerId);
    if (result.ok && result.data) {
      setOffer(result.data);
    } else {
      setError(result.error ?? CONTRACT_PAGE_COPY.FETCH_ERROR_FALLBACK);
    }
    setLoading(false);
    return result;
  }, [offerId]);

  useEffect(() => {
    void fetchOffer();
  }, [fetchOffer]);

  const generateContract = useCallback(async (): Promise<
    ContractServiceResult<GeneratedContract>
  > => {
    setIsGenerating(true);
    setGenerateError(null);
    const result = await contractGeneratorService.generateContractFromOffer(
      offerId,
      customizations
    );
    if (result.ok && result.data) {
      setContract(result.data);
      setStep('review');
    } else {
      setGenerateError(result.error ?? CONTRACT_PAGE_COPY.GENERATE_ERROR_FALLBACK);
    }
    setIsGenerating(false);
    return result;
  }, [customizations, offerId]);

  const updateCustomization = useCallback((field: AddendaFieldKey, value: string): void => {
    setCustomizations(prev => ({ ...prev, [field]: value }));
  }, []);

  const goToStep = useCallback(
    (targetStep: ContractGenStep): boolean => {
      if (!isStepAccessible(targetStep, contract)) return false;
      setStep(targetStep);
      return true;
    },
    [contract]
  );

  const copyContractContent = useCallback(async (): Promise<boolean> => {
    if (!contract || typeof navigator === 'undefined' || !navigator.clipboard) return false;
    const text = contract.htmlContent || CONTRACT_PAGE_COPY.DEFAULT_CLAUSE_FALLBACK;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), CONTRACT_COPY_RESET_MS);
      return true;
    } catch {
      return false;
    }
  }, [contract]);

  const dismissGenerateError = useCallback((): void => {
    setGenerateError(null);
  }, []);

  return {
    step,
    setStep,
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
  };
}
