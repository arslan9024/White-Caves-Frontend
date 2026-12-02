import type { RelationalSidebarState } from './relationalSidebarSlice';

type RootStateWithRelationalSidebar = {
  relationalSidebar: RelationalSidebarState;
};

export const selectSelectedDepartment = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.selectedDepartment;
export const selectSelectedService = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.selectedService;
export const selectSelectedSubitem = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.selectedSubitem;
export const selectSelectedAssistant = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.selectedAssistant;
export const selectActiveContext = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.activeContext;
export const selectShowFeatureSidebar = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.showFeatureSidebar;
export const selectFilteredAssistants = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.filteredAssistants;
export const selectFilteredServices = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.filteredServices;
export const selectAssistantNotifications = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.assistantNotifications;
export const selectContextData = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.contextData;
export const selectSelectionHistory = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.selectionHistory;
export const selectServiceStateCache = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.serviceStateCache;
export const selectMainContentLoading = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.mainContentLoading;
export const selectMainContentError = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.mainContentError;
export const selectDepartmentData = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.departmentData;
export const selectAssistantData = (state: RootStateWithRelationalSidebar) =>
  state.relationalSidebar.assistantData;

// Helper selector to get cached state for current service
export const selectCurrentServiceCache = (state: RootStateWithRelationalSidebar) => {
  const dept = state.relationalSidebar.selectedDepartment;
  const service = state.relationalSidebar.selectedService;
  if (!dept || !service) return null;
  const cacheKey = `${dept}_${service}`;
  return state.relationalSidebar.serviceStateCache[cacheKey] || null;
};
