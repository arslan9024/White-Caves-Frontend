/* eslint-disable @typescript-eslint/ban-ts-comment */
import { createSlice, createSelector } from '@reduxjs/toolkit';

const ROLE_PERMISSIONS = {
  md: {
    canViewAllDashboards: true,
    canManageAgents: true,
    canManageFinances: true,
    canAccessAIAssistants: true,
    canManageProperties: true,
    canManageLeads: true,
    canAccessAnalytics: true,
    canManageSettings: true,
    canViewExecutiveReports: true,
    canAccessConfidentialVault: true,
    isSuperUser: true,
    isDecisionMaker: true,
    dashboards: [
      'executive',
      'agents',
      'properties',
      'leads',
      'finance',
      'analytics',
      'settings',
      'ai-command',
    ],
  },
  owner: {
    canViewAllDashboards: true,
    canManageAgents: true,
    canManageFinances: true,
    canAccessAIAssistants: true,
    canManageProperties: true,
    canManageLeads: true,
    canAccessAnalytics: true,
    canManageSettings: true,
    canViewExecutiveReports: true,
    dashboards: [
      'executive',
      'agents',
      'properties',
      'leads',
      'finance',
      'analytics',
      'settings',
      'ai-command',
    ],
  },
  agent: {
    canViewAllDashboards: false,
    canManageAgents: false,
    canManageFinances: false,
    canAccessAIAssistants: true,
    canManageProperties: true,
    canManageLeads: true,
    canAccessAnalytics: false,
    canManageSettings: false,
    canViewExecutiveReports: false,
    dashboards: ['agent', 'my-properties', 'my-leads', 'tasks'],
  },
  buyer: {
    canViewAllDashboards: false,
    canManageAgents: false,
    canManageFinances: false,
    canAccessAIAssistants: false,
    canManageProperties: false,
    canManageLeads: false,
    canAccessAnalytics: false,
    canManageSettings: false,
    canViewExecutiveReports: false,
    dashboards: ['search', 'favorites', 'inquiries', 'profile'],
  },
  seller: {
    canViewAllDashboards: false,
    canManageAgents: false,
    canManageFinances: false,
    canAccessAIAssistants: false,
    canManageProperties: true,
    canManageLeads: false,
    canAccessAnalytics: false,
    canManageSettings: false,
    canViewExecutiveReports: false,
    dashboards: ['my-listings', 'inquiries', 'analytics', 'profile'],
  },
  managing_director: {
    canViewAllDashboards: true,
    canManageAgents: true,
    canManageFinances: true,
    canAccessAIAssistants: true,
    canManageProperties: true,
    canManageLeads: true,
    canAccessAnalytics: true,
    canManageSettings: true,
    canViewExecutiveReports: true,
    canAccessConfidentialVault: true,
    isSuperUser: true,
    isDecisionMaker: true,
    dashboards: [
      'executive',
      'agents',
      'properties',
      'leads',
      'finance',
      'analytics',
      'settings',
      'ai-command',
    ],
  },
  leasing_agent: {
    canViewAllDashboards: false,
    canManageAgents: false,
    canManageFinances: false,
    canAccessAIAssistants: true,
    canManageProperties: true,
    canManageLeads: true,
    canAccessAnalytics: false,
    canManageSettings: false,
    canViewExecutiveReports: false,
    dashboards: ['leasing-ops', 'my-properties', 'my-leads', 'contracts', 'tasks'],
  },
  'leasing-agent': {
    canViewAllDashboards: false,
    canManageAgents: false,
    canManageFinances: false,
    canAccessAIAssistants: true,
    canManageProperties: true,
    canManageLeads: true,
    canAccessAnalytics: false,
    canManageSettings: false,
    canViewExecutiveReports: false,
    dashboards: ['leasing-ops', 'my-properties', 'my-leads', 'contracts', 'tasks'],
  },
  tenant: {
    canViewAllDashboards: false,
    canManageAgents: false,
    canManageFinances: false,
    canAccessAIAssistants: false,
    canManageProperties: false,
    canManageLeads: false,
    canAccessAnalytics: false,
    canManageSettings: false,
    canViewExecutiveReports: false,
    dashboards: ['rentals', 'applications', 'contracts', 'profile'],
  },
};

const initialState: Record<string, any> = {
  activeRole: null,
  userId: null,
  userName: null,
  userEmail: null,
  userAvatar: null,
  isAuthenticated: false,
  permissions: {},
  featureFlags: {
    aiAssistants: true,
    whatsappIntegration: true,
    advancedAnalytics: true,
    documentManagement: true,
    paymentProcessing: true,
  },
  sessionInfo: {
    loginTime: null,
    lastActivity: null,
    deviceType: null,
  },
};

const accessControlSlice = createSlice({
  name: 'accessControl',
  initialState,
  reducers: {
    setActiveRole: (state, action: { payload: keyof typeof ROLE_PERMISSIONS }) => {
      const role = action.payload;
      if (ROLE_PERMISSIONS[role]) {
        state.activeRole = role as never;
        state.permissions = ROLE_PERMISSIONS[role];
      }
    },
    setUserInfo: (
      state,
      action: {
        payload: {
          userId: string | null;
          userName: string | null;
          userEmail: string | null;
          userAvatar: string | null;
          role?: keyof typeof ROLE_PERMISSIONS;
        };
      }
    ) => {
      const { userId, userName, userEmail, userAvatar, role } = action.payload;
      state.userId = userId as never;
      state.userName = userName as never;
      state.userEmail = userEmail as never;
      state.userAvatar = userAvatar as never;
      state.isAuthenticated = true;
      if (role && ROLE_PERMISSIONS[role]) {
        state.activeRole = role as never;
        state.permissions = ROLE_PERMISSIONS[role];
      }
    },
    clearUserInfo: state => {
      state.userId = null;
      state.userName = null;
      state.userEmail = null;
      state.userAvatar = null;
      state.isAuthenticated = false;
      state.activeRole = null;
      state.permissions = {};
    },
    updateFeatureFlag: (
      state,
      action: { payload: { flag: keyof typeof state.featureFlags; enabled: boolean } }
    ) => {
      const { flag, enabled } = action.payload;
      if (flag in state.featureFlags) {
        state.featureFlags[flag] = enabled;
      }
    },
    updateSessionInfo: (state, action) => {
      state.sessionInfo = { ...state.sessionInfo, ...action.payload };
    },
  },
});

export const { setActiveRole, setUserInfo, clearUserInfo, updateFeatureFlag, updateSessionInfo } =
  accessControlSlice.actions;

const selectAccessControl = (state: { accessControl?: typeof initialState }) => state.accessControl;

export const selectActiveRole = createSelector(
  [selectAccessControl],
  ac => ac?.activeRole || 'owner'
);

export const selectPermissions = createSelector(
  [selectAccessControl],
  ac => ac?.permissions || ROLE_PERMISSIONS.owner
);

export const selectUserInfo = createSelector([selectAccessControl], ac => ({
  userId: ac?.userId,
  userName: ac?.userName,
  userEmail: ac?.userEmail,
  userAvatar: ac?.userAvatar,
  isAuthenticated: ac?.isAuthenticated || false,
}));

export const selectFeatureFlags = createSelector(
  [selectAccessControl],
  ac => ac?.featureFlags || initialState.featureFlags
);

export const selectCanAccessDashboard = (dashboardId: string) =>
  createSelector(
    [selectPermissions],
    permissions => (permissions as any)?.dashboards?.includes(dashboardId) || false
  );

export const selectHasPermission = (permission: string) =>
  createSelector(
    [selectPermissions],
    permissions => (permissions as Record<string, unknown>)?.[permission] || false
  );

export const selectIsOwner = createSelector([selectActiveRole], role => role === 'owner');

export const selectIsAgent = createSelector([selectActiveRole], role => role === 'agent');

export const ROLE_PERMISSIONS_MAP = ROLE_PERMISSIONS;

export default accessControlSlice.reducer;
