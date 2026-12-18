/**
 * useJobOffersQuery.ts — TanStack Query Hooks for Floor 3 HR Job Offers (AEG-041 / AEG-042)
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createJobOfferDraft,
  fetchJobOffers,
  renderOfferPreviewApi,
  transitionJobOffer,
} from './hrOffers.api';
import type { JobOfferFormValues, OfferTransitionAction } from './hrOffers.types';

export const HR_OFFERS_QUERY_KEY = ['hr-offers'] as const;

export function useJobOffersList(statusFilter?: string) {
  return useQuery({
    queryKey: [...HR_OFFERS_QUERY_KEY, statusFilter ?? 'ALL'],
    queryFn: () => fetchJobOffers(statusFilter),
  });
}

export function useCreateJobOfferMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: JobOfferFormValues) => createJobOfferDraft(values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HR_OFFERS_QUERY_KEY });
    },
  });
}

export function useTransitionJobOfferMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { id: string; action: OfferTransitionAction }) =>
      transitionJobOffer(params.id, params.action),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HR_OFFERS_QUERY_KEY });
    },
  });
}

export function useOfferPreviewMutation() {
  return useMutation({
    mutationFn: (values: Partial<JobOfferFormValues>) => renderOfferPreviewApi(values),
  });
}
