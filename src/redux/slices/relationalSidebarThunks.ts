import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchDepartmentDataFromApi } from '../../mocks/apiHandler';

// Thunk for fetching department-specific data
export const fetchDepartmentData = createAsyncThunk<any, string, { rejectValue: string }>(
  'relationalSidebar/fetchDepartmentData',
  async (departmentId, { rejectWithValue }) => {
    try {
      const response = await fetchDepartmentDataFromApi(departmentId);
      if (!response.success) throw new Error(response.error);
      return response.data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

// Thunk for fetching assistant data
export const fetchAssistantData = createAsyncThunk<any, string, { rejectValue: string }>(
  'relationalSidebar/fetchAssistantData',
  async (assistantId, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/ai/assistants/${assistantId}`);
      if (response.ok) {
        const json = await response.json();
        return json.data || json;
      }

      return {
        id: assistantId,
        name: `Nadia Assistant ${assistantId}`,
        status: 'active',
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);

// Thunk for fetching context-specific data (e.g., inventory)
export const fetchContextualData = createAsyncThunk<
  any,
  { assistantId: string; context: string },
  { rejectValue: string }
>(
  'relationalSidebar/fetchContextualData',
  async ({ assistantId, context }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/v1/ai/assistants/${assistantId}/contexts/${context}`);
      if (response.ok) {
        const json = await response.json();
        return json.data || json;
      }

      return {
        context,
        assistantId,
        data: [],
      };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : String(error));
    }
  }
);
