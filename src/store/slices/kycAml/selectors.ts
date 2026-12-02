import { initialState } from './initialState';

interface KycAmlRootState {
  kycAml?: typeof initialState & {
    activeProfile?: unknown;
    selectedAlert?: unknown;
    notifications?: Array<{ read?: boolean }>;
  };
}

export const selectKYCProfiles = (state: KycAmlRootState) =>
  state.kycAml?.profiles || initialState.profiles;
export const selectVerificationQueue = (state: KycAmlRootState) =>
  state.kycAml?.verificationQueue || initialState.verificationQueue;
export const selectAMLAlerts = (state: KycAmlRootState) =>
  state.kycAml?.alerts || initialState.alerts;
export const selectPEPScreening = (state: KycAmlRootState) =>
  state.kycAml?.pepScreening || initialState.pepScreening;
export const selectSanctionsCheck = (state: KycAmlRootState) =>
  state.kycAml?.sanctionsCheck || initialState.sanctionsCheck;
export const selectComplianceStats = (state: KycAmlRootState) =>
  state.kycAml?.stats || initialState.stats;
export const selectActiveProfile = (state: KycAmlRootState) => state.kycAml?.activeProfile || null;
export const selectSelectedAlert = (state: KycAmlRootState) => state.kycAml?.selectedAlert || null;
export const selectFilters = (state: KycAmlRootState) =>
  state.kycAml?.filters || initialState.filters;
export const selectNotifications = (state: KycAmlRootState) => state.kycAml?.notifications || [];
export const selectUnreadNotifications = (state: KycAmlRootState) =>
  (state.kycAml?.notifications || []).filter((n: { read?: boolean }) => !n.read);
export const selectUIState = (state: KycAmlRootState) => state.kycAml?.ui || initialState.ui;

export const selectHighRiskProfiles = (state: KycAmlRootState) =>
  (state.kycAml?.profiles?.data || []).filter(
    (p: { riskLevel?: string }) => p.riskLevel === 'HIGH' || p.riskLevel === 'PROHIBITED'
  );

export const selectPendingVerifications = (state: KycAmlRootState) =>
  (state.kycAml?.verificationQueue?.data || []).filter(
    (p: { status?: string }) => p.status === 'PENDING_VERIFICATION'
  );

export const selectActiveAlerts = (state: KycAmlRootState) =>
  (state.kycAml?.alerts?.data || []).filter(
    (a: { status?: string }) => a.status === 'OPEN' || a.status === 'INVESTIGATING'
  );
