/**
 * landlordSlice.js
 * White Caves Real Estate LLC — AEGIS V5.0 Architecture
 *
 * 🏢 CANONICAL FLOOR BLUEPRINT:
 * SECTION B: THE REVENUE, INVENTORY & OPERATIONAL PIPELINE
 * FLOOR 06: Leasing & Tenancy Operations (Activity 2 Core)
 * Triad Formula: Rental Lifecycle Execution / Landlord Portfolio Onboarding / Tenancy Regulatory Compliance
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunks for API calls
export const fetchLandlordStats = createAsyncThunk(
  'landlord/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/landlord/stats');
      if (!response.ok) throw new Error('Failed to fetch stats');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

export const fetchLandlordProperties = createAsyncThunk(
  'landlord/fetchProperties',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/landlord/properties');
      if (!response.ok) throw new Error('Failed to fetch properties');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

export const fetchLandlordMaintenance = createAsyncThunk(
  'landlord/fetchMaintenance',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/landlord/maintenance');
      if (!response.ok) throw new Error('Failed to fetch maintenance');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

export const fetchLandlordFinances = createAsyncThunk(
  'landlord/fetchFinances',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/landlord/finances');
      if (!response.ok) throw new Error('Failed to fetch finances');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

export const addProperty = createAsyncThunk(
  'landlord/addProperty',
  async (propertyData, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/landlord/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(propertyData),
      });
      if (!response.ok) throw new Error('Failed to add property');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

export const updateMaintenance = createAsyncThunk(
  'landlord/updateMaintenance',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/landlord/maintenance/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Failed to update maintenance');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

const initialState = {
  stats: null,
  properties: [],
  maintenance: [],
  finances: null,
  loading: false,
  error: null,
  lastFetch: null,
  activeTab: 'overview',
  selectedProperty: null,
};

const landlordSlice = createSlice({
  name: 'landlord',
  initialState,
  reducers: {
    setActiveTab: (state: Record<string, any>, action: { payload: any }) => {
      state.activeTab = action.payload;
    },
    selectProperty: (state: Record<string, any>, action: { payload: any }) => {
      state.selectedProperty = action.payload;
    },
    clearError: (state: Record<string, any>) => {
      state.error = null;
    },
    // Optimistic updates
    optimisticAddProperty: (state: Record<string, any>, action: { payload: any }) => {
      state.properties.push(action.payload);
    },
    optimisticUpdateMaintenance: (state: Record<string, any>, action: { payload: any }) => {
      const request = state.maintenance.find((r: any) => r.id === action.payload.id);
      if (request) {
        request.status = action.payload.status;
      }
    },
  },
  extraReducers: builder => {
    // Fetch Stats
    builder
      .addCase(fetchLandlordStats.pending, (state: Record<string, any>) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchLandlordStats.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.stats = action.payload.stats;
          state.lastFetch = Date.now();
        }
      )
      .addCase(
        fetchLandlordStats.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.error = action.payload;
        }
      );

    // Fetch Properties
    builder
      .addCase(fetchLandlordProperties.pending, (state: Record<string, any>) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchLandlordProperties.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.properties = action.payload.properties;
          state.lastFetch = Date.now();
        }
      )
      .addCase(
        fetchLandlordProperties.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.error = action.payload;
        }
      );

    // Fetch Maintenance
    builder
      .addCase(fetchLandlordMaintenance.pending, (state: Record<string, any>) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchLandlordMaintenance.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.maintenance = action.payload.requests;
          state.lastFetch = Date.now();
        }
      )
      .addCase(
        fetchLandlordMaintenance.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.error = action.payload;
        }
      );

    // Fetch Finances
    builder
      .addCase(fetchLandlordFinances.pending, (state: Record<string, any>) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchLandlordFinances.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.finances = action.payload.finances;
          state.lastFetch = Date.now();
        }
      )
      .addCase(
        fetchLandlordFinances.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.loading = false;
          state.error = action.payload;
        }
      );

    // Add Property
    builder
      .addCase(addProperty.fulfilled, (state: Record<string, any>, action: { payload: any }) => {
        state.properties.push(action.payload);
        state.error = null;
      })
      .addCase(addProperty.rejected, (state: Record<string, any>, action: { payload: any }) => {
        state.error = action.payload;
      });

    // Update Maintenance
    builder
      .addCase(
        updateMaintenance.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          const index = state.maintenance.findIndex((r: any) => r.id === action.payload.id);
          if (index !== -1) {
            state.maintenance[index] = action.payload;
          }
          state.error = null;
        }
      )
      .addCase(
        updateMaintenance.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.error = action.payload;
        }
      );
  },
});

export const {
  setActiveTab,
  selectProperty,
  clearError,
  optimisticAddProperty,
  optimisticUpdateMaintenance,
} = landlordSlice.actions;

export default landlordSlice.reducer;
