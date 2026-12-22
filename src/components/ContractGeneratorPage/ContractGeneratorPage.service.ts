/**
 * Contract Generator Page — OOP Service Layer (12-Way Wilkes Architecture)
 * Encapsulates authenticated DLD contract API calls with typed status returns.
 */

import { authFetch } from '../../utils/authFetch';
import {
  CONTRACT_API_ENDPOINTS,
  CONTRACT_COMPANY_NAME,
  CONTRACT_PAGE_COPY,
  CONTRACT_RESULT_STATUS,
} from './ContractGeneratorPage.constants';
import { buildGenerateContractPayload, normalizeOfferPayload } from './ContractGeneratorPage.fp';
import type {
  ContractCustomizations,
  ContractServiceResult,
  GeneratedContract,
  OfferPayload,
} from './ContractGeneratorPage.types';

export class ContractGeneratorService {
  public async fetchOfferById(offerId?: string): Promise<ContractServiceResult<OfferPayload>> {
    if (!offerId) {
      return {
        ok: false,
        status: CONTRACT_RESULT_STATUS.MISSING_OFFER_ID,
        error: CONTRACT_PAGE_COPY.MISSING_OFFER_ERROR,
      };
    }

    try {
      const response = await authFetch(CONTRACT_API_ENDPOINTS.fetchOffer(offerId));
      if (!response.ok) {
        return {
          ok: false,
          status: CONTRACT_RESULT_STATUS.FETCH_FAILED,
          error: CONTRACT_PAGE_COPY.FETCH_ERROR_FALLBACK,
        };
      }

      const raw = (await response.json()) as { data?: OfferPayload } & Partial<OfferPayload>;
      const offer = normalizeOfferPayload(raw);
      if (!offer) {
        return {
          ok: false,
          status: CONTRACT_RESULT_STATUS.FETCH_FAILED,
          error: CONTRACT_PAGE_COPY.FETCH_ERROR_FALLBACK,
        };
      }

      return {
        ok: true,
        status: CONTRACT_RESULT_STATUS.FETCHED,
        data: offer,
      };
    } catch (err) {
      return {
        ok: false,
        status: CONTRACT_RESULT_STATUS.FETCH_FAILED,
        error: err instanceof Error ? err.message : CONTRACT_PAGE_COPY.FETCH_ERROR_FALLBACK,
      };
    }
  }

  public async generateContractFromOffer(
    offerId: string | undefined,
    customizations: ContractCustomizations
  ): Promise<ContractServiceResult<GeneratedContract>> {
    if (!offerId) {
      return {
        ok: false,
        status: CONTRACT_RESULT_STATUS.MISSING_OFFER_ID,
        error: CONTRACT_PAGE_COPY.MISSING_OFFER_ERROR,
      };
    }

    try {
      const response = await authFetch(CONTRACT_API_ENDPOINTS.generateFromOffer(offerId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildGenerateContractPayload(CONTRACT_COMPANY_NAME, customizations)),
      });

      if (!response.ok) {
        return {
          ok: false,
          status: CONTRACT_RESULT_STATUS.GENERATE_FAILED,
          error: CONTRACT_PAGE_COPY.GENERATE_ERROR_FALLBACK,
        };
      }

      const payload = (await response.json()) as { data?: GeneratedContract };
      if (!payload.data) {
        return {
          ok: false,
          status: CONTRACT_RESULT_STATUS.GENERATE_FAILED,
          error: CONTRACT_PAGE_COPY.GENERATE_ERROR_FALLBACK,
        };
      }

      return {
        ok: true,
        status: CONTRACT_RESULT_STATUS.GENERATED,
        data: payload.data,
      };
    } catch (err) {
      return {
        ok: false,
        status: CONTRACT_RESULT_STATUS.GENERATE_FAILED,
        error: err instanceof Error ? err.message : CONTRACT_PAGE_COPY.GENERATE_ERROR_FALLBACK,
      };
    }
  }
}

export const contractGeneratorService = new ContractGeneratorService();
