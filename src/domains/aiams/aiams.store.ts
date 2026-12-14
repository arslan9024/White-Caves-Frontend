// White-Caves-Frontend/src/domains/aiams/aiams.store.ts (< 350 lines | AEG-041 & AEG-042)
import { create } from 'zustand';

interface AiamsUiState {
  readonly selectedFloor: number | null;
  setSelectedFloor: (floor: number | null) => void;
}

export const useAiamsUiStore = create<AiamsUiState>(set => ({
  selectedFloor: null,
  setSelectedFloor: selectedFloor => set({ selectedFloor }),
}));
