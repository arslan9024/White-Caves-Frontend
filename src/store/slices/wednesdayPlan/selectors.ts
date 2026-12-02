import { createSelector } from '@reduxjs/toolkit';

interface WednesdayState {
  wednesday: {
    plan: unknown;
    zoe: { requirements: unknown; metrics: unknown; approvedChanges: unknown };
    aurora: {
      monitoring: unknown;
      findings: {
        criticalIssues: Array<{ status: string }>;
        blockers: Array<{ status: string }>;
      };
    };
    escalations: { active: unknown; history: unknown };
    timeline: unknown;
    knowledgeBase: { plan: unknown };
    ui: unknown;
  };
}

export const selectWednesdayPlan = (state: WednesdayState) => state.wednesday.plan;
export const selectZoeRequirements = (state: WednesdayState) => state.wednesday.zoe.requirements;
export const selectZoeMetrics = (state: WednesdayState) => state.wednesday.zoe.metrics;
export const selectZoeApprovedChanges = (state: WednesdayState) =>
  state.wednesday.zoe.approvedChanges;
export const selectAuroraMonitoring = (state: WednesdayState) => state.wednesday.aurora.monitoring;
export const selectAuroraFindings = (state: WednesdayState) => state.wednesday.aurora.findings;
export const selectActiveEscalations = (state: WednesdayState) =>
  state.wednesday.escalations.active;
export const selectEscalationHistory = (state: WednesdayState) =>
  state.wednesday.escalations.history;
export const selectTimelineProgress = (state: WednesdayState) => state.wednesday.timeline;
export const selectKnowledgeBase = (state: WednesdayState) => state.wednesday.knowledgeBase.plan;
export const selectUIState = (state: WednesdayState) => state.wednesday.ui;
export const selectCriticalAlerts = createSelector([selectAuroraFindings], findings =>
  findings.criticalIssues.filter(i => i.status === 'open')
);
export const selectOpenBlockers = createSelector([selectAuroraFindings], findings =>
  findings.blockers.filter(b => b.status === 'open')
);
