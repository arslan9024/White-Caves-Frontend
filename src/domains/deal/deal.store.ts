// White-Caves-Frontend/src/domains/deal/deal.store.ts (< 350 lines | AEG-041 & AEG-042)
import { create } from 'zustand';

export type DealStage =
  'DRAFT' | 'OFFER_ACCEPTED' | 'CONTRACT_SIGNED' | 'ESCROW_OR_PDC_LOCKED' | 'CLOSED' | 'CANCELLED';

interface DealUiState {
  readonly selectedDealId: string | null;
  readonly stageFilter: DealStage | 'ALL';
  selectDeal: (dealId: string | null) => void;
  setStageFilter: (stage: DealStage | 'ALL') => void;
  resetUi: () => void;
}

export const useDealUiStore = create<DealUiState>(set => ({
  selectedDealId: null,
  stageFilter: 'ALL',
  selectDeal: selectedDealId => set({ selectedDealId }),
  setStageFilter: stageFilter => set({ stageFilter }),
  resetUi: () => set({ selectedDealId: null, stageFilter: 'ALL' }),
}));
