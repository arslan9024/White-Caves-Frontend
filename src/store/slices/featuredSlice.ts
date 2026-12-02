import { createSlice, createSelector } from '@reduxjs/toolkit';

interface FeaturedState {
  featuredProperties: Array<Record<string, unknown>>;
  lastUpdated: string | null;
  isLoading: boolean;
  error: string | null;
  selectionCriteria: {
    inquiriesWeight: number;
    viewsWeight: number;
    qualityWeight: number;
    isNewBonus: number;
    maxFeatured: number;
  };
  dailyLoopEnabled: boolean;
  loopInterval: number;
}

const initialState: FeaturedState = {
  featuredProperties: [],
  lastUpdated: null,
  isLoading: false,
  error: null,
  selectionCriteria: {
    inquiriesWeight: 3,
    viewsWeight: 0.5,
    qualityWeight: 2,
    isNewBonus: 10,
    maxFeatured: 10,
  },
  dailyLoopEnabled: true,
  loopInterval: 24 * 60 * 60 * 1000,
};

const featuredSlice = createSlice({
  name: 'featured',
  initialState,
  reducers: {
    setFeaturedProperties: (state, action) => {
      state.featuredProperties = action.payload;
      state.lastUpdated = new Date().toISOString();
      state.isLoading = false;
      state.error = null;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    updateSelectionCriteria: (state, action) => {
      state.selectionCriteria = { ...state.selectionCriteria, ...action.payload };
    },
    toggleDailyLoop: state => {
      state.dailyLoopEnabled = !state.dailyLoopEnabled;
    },
    clearFeatured: state => {
      state.featuredProperties = [];
      state.lastUpdated = null;
    },
  },
});

export const {
  setFeaturedProperties,
  setLoading,
  setError,
  updateSelectionCriteria,
  toggleDailyLoop,
  clearFeatured,
} = featuredSlice.actions;

export const selectFeaturedProperties = (state: { featured?: FeaturedState }) =>
  state.featured?.featuredProperties || [];
export const selectLastUpdated = (state: { featured?: FeaturedState }) =>
  state.featured?.lastUpdated;
export const selectIsLoading = (state: { featured?: FeaturedState }) => state.featured?.isLoading;
export const selectSelectionCriteria = (state: { featured?: FeaturedState }) =>
  state.featured?.selectionCriteria;
export const selectDailyLoopEnabled = (state: { featured?: FeaturedState }) =>
  state.featured?.dailyLoopEnabled;

export const selectFeaturedCount = createSelector(
  [selectFeaturedProperties],
  properties => properties.length
);

export const selectFeaturedByType = createSelector(
  [selectFeaturedProperties, (_: unknown, type: string) => type],
  (properties, type) => properties.filter((p: Record<string, unknown>) => p.type === type)
);

interface PropertyItem {
  inquiries?: number;
  views?: number;
  qualityScore?: number;
  isNew?: boolean;
  status?: string;
  [key: string]: unknown;
}

export const scoreProperty = (
  property: PropertyItem,
  criteria: FeaturedState['selectionCriteria']
) => {
  const inquiries = property.inquiries || 0;
  const views = property.views || 0;
  const quality = property.qualityScore || 5;
  const isNew = property.isNew ? 1 : 0;

  return (
    inquiries * criteria.inquiriesWeight +
    views * criteria.viewsWeight +
    quality * criteria.qualityWeight +
    isNew * criteria.isNewBonus
  );
};

export const selectTopProperties = (
  allProperties: PropertyItem[],
  criteria: FeaturedState['selectionCriteria'],
  maxCount = 10
) => {
  if (!allProperties || allProperties.length === 0) return [];

  const available = allProperties.filter(
    (p: PropertyItem) => p.status === 'available' || p.status === 'active' || !p.status
  );

  const scored = available.map((property: PropertyItem) => ({
    ...property,
    featuredScore: scoreProperty(property, criteria),
  }));

  scored.sort((a, b) => b.featuredScore - a.featuredScore);

  return scored.slice(0, maxCount);
};

export const runDailySelection =
  () =>
  async (
    dispatch: (action: unknown) => void,
    getState: () => { featured?: FeaturedState; inventory?: { properties?: PropertyItem[] } }
  ) => {
    dispatch(setLoading(true));

    try {
      const state = getState();
      const criteria = selectSelectionCriteria(state) || initialState.selectionCriteria;
      const allProperties = state.inventory?.properties || [];

      const topProperties = selectTopProperties(allProperties, criteria, criteria.maxFeatured);

      dispatch(setFeaturedProperties(topProperties));
    } catch (error) {
      dispatch(setError(error instanceof Error ? error.message : String(error)));
    }
  };

export default featuredSlice.reducer;
