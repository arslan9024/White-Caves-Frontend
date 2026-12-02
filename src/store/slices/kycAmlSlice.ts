import { createSlice } from '@reduxjs/toolkit';
import { initialState } from './kycAml/initialState';
import {
  fetchKYCProfiles,
  fetchVerificationQueue,
  fetchAMLAlerts,
  fetchComplianceStats,
  createKYCProfile,
  updateKYCProfile,
  verifyDocument,
  runPEPScreening,
  runSanctionsCheck,
  resolveAMLAlert,
} from './kycAml/thunks';

// ── Re-exports ──
export * from './kycAml/thunks';
export * from './kycAml/selectors';

const kycAmlSlice = createSlice({
  name: 'kycAml',
  initialState,
  reducers: {
    setActiveProfile: (state: Record<string, any>, action: { payload: any }) => {
      state.activeProfile = action.payload;
    },
    setSelectedAlert: (state: Record<string, any>, action: { payload: any }) => {
      state.selectedAlert = action.payload;
    },
    setFilters: (state: Record<string, any>, action: { payload: any }) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state: Record<string, any>) => {
      state.filters = initialState.filters;
    },
    setActiveTab: (state: Record<string, any>, action: { payload: any }) => {
      state.ui.activeTab = action.payload;
    },
    setSidePanel: (state: Record<string, any>, action: { payload: any }) => {
      state.ui.sidePanel = action.payload;
    },
    addNotification: (state: Record<string, any>, action: { payload: any }) => {
      state.notifications.unshift({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        read: false,
        ...action.payload,
      });
      if (state.notifications.length > 50) {
        state.notifications.pop();
      }
    },
    markNotificationRead: (state: Record<string, any>, action: { payload: any }) => {
      const notification = state.notifications.find((n: any) => n.id === action.payload);
      if (notification) notification.read = true;
    },
    markAllNotificationsRead: (state: Record<string, any>) => {
      state.notifications.forEach((n: any) => (n.read = true));
    },
    clearNotifications: (state: Record<string, any>) => {
      state.notifications = [];
    },
    toggleNotifications: (state: Record<string, any>) => {
      state.ui.showNotifications = !state.ui.showNotifications;
    },
    realTimeAlertReceived: (state: Record<string, any>, action: { payload: any }) => {
      const alert = action.payload;
      state.alerts.data.unshift(alert);
      state.alerts.unreadCount += 1;
      state.notifications.unshift({
        id: Date.now(),
        type: 'aml_alert',
        severity: alert.severity,
        title: 'New AML Alert',
        message: alert.description,
        timestamp: new Date().toISOString(),
        read: false,
        alertId: alert.id,
      });
    },
    realTimeProfileUpdate: (state: Record<string, any>, action: { payload: any }) => {
      const updated = action.payload;
      const index = state.profiles.data.findIndex((p: any) => p.id === updated.id);
      if (index !== -1) {
        state.profiles.data[index] = updated;
      }
      if (state.activeProfile?.id === updated.id) {
        state.activeProfile = updated;
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchKYCProfiles.pending, (state: Record<string, any>) => {
        state.profiles.loading = true;
        state.profiles.error = null;
      })
      .addCase(
        fetchKYCProfiles.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.profiles.loading = false;
          state.profiles.data = action.payload.data || action.payload;
          if (action.payload.pagination) {
            state.profiles.pagination = action.payload.pagination;
          }
        }
      )
      .addCase(
        fetchKYCProfiles.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.profiles.loading = false;
          state.profiles.error = action.payload;
        }
      )
      .addCase(fetchVerificationQueue.pending, (state: Record<string, any>) => {
        state.verificationQueue.loading = true;
        state.verificationQueue.error = null;
      })
      .addCase(
        fetchVerificationQueue.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.verificationQueue.loading = false;
          state.verificationQueue.data = action.payload.data || action.payload;
        }
      )
      .addCase(
        fetchVerificationQueue.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.verificationQueue.loading = false;
          state.verificationQueue.error = action.payload;
        }
      )
      .addCase(fetchAMLAlerts.pending, (state: Record<string, any>) => {
        state.alerts.loading = true;
        state.alerts.error = null;
      })
      .addCase(fetchAMLAlerts.fulfilled, (state: Record<string, any>, action: { payload: any }) => {
        state.alerts.loading = false;
        state.alerts.data = action.payload.data || action.payload;
      })
      .addCase(fetchAMLAlerts.rejected, (state: Record<string, any>, action: { payload: any }) => {
        state.alerts.loading = false;
        state.alerts.error = action.payload;
      })
      .addCase(fetchComplianceStats.pending, (state: Record<string, any>) => {
        state.stats.loading = true;
        state.stats.error = null;
      })
      .addCase(
        fetchComplianceStats.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.stats.loading = false;
          state.stats.data = action.payload;
        }
      )
      .addCase(
        fetchComplianceStats.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.stats.loading = false;
          state.stats.error = action.payload;
        }
      )
      .addCase(
        createKYCProfile.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.profiles.data.unshift(action.payload);
        }
      )
      .addCase(
        updateKYCProfile.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          const index = state.profiles.data.findIndex((p: any) => p.id === action.payload.id);
          if (index !== -1) {
            state.profiles.data[index] = action.payload;
          }
        }
      )
      .addCase(verifyDocument.fulfilled, (state: Record<string, any>, action: { payload: any }) => {
        if (state.activeProfile) {
          const docIndex = state.activeProfile.documents?.findIndex(
            (d: any) => d.type === action.payload.documentType
          );
          if (docIndex !== -1) {
            state.activeProfile.documents[docIndex] = {
              ...state.activeProfile.documents[docIndex],
              ...action.payload.verification,
            };
          }
        }
      })
      .addCase(runPEPScreening.pending, (state: Record<string, any>) => {
        state.pepScreening.loading = true;
        state.pepScreening.error = null;
      })
      .addCase(
        runPEPScreening.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.pepScreening.loading = false;
          state.pepScreening.results = action.payload;
        }
      )
      .addCase(runPEPScreening.rejected, (state: Record<string, any>, action: { payload: any }) => {
        state.pepScreening.loading = false;
        state.pepScreening.error = action.payload;
      })
      .addCase(runSanctionsCheck.pending, (state: Record<string, any>) => {
        state.sanctionsCheck.loading = true;
        state.sanctionsCheck.error = null;
      })
      .addCase(
        runSanctionsCheck.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          state.sanctionsCheck.loading = false;
          state.sanctionsCheck.results = action.payload;
        }
      )
      .addCase(
        runSanctionsCheck.rejected,
        (state: Record<string, any>, action: { payload: any }) => {
          state.sanctionsCheck.loading = false;
          state.sanctionsCheck.error = action.payload;
        }
      )
      .addCase(
        resolveAMLAlert.fulfilled,
        (state: Record<string, any>, action: { payload: any }) => {
          const index = state.alerts.data.findIndex((a: any) => a.id === action.payload.id);
          if (index !== -1) {
            state.alerts.data[index] = action.payload;
          }
          if (state.selectedAlert?.id === action.payload.id) {
            state.selectedAlert = action.payload;
          }
        }
      );
  },
});

export const {
  setActiveProfile,
  setSelectedAlert,
  setFilters,
  clearFilters,
  setActiveTab,
  setSidePanel,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,
  clearNotifications,
  toggleNotifications,
  realTimeAlertReceived,
  realTimeProfileUpdate,
} = kycAmlSlice.actions;

export default kycAmlSlice.reducer;
