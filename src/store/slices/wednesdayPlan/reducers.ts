export const wednesdayPlanReducers = {
  startWednesdayExecution: (state: Record<string, any>) => {
    state.plan.status = 'in_progress';
    state.plan.lastUpdated = new Date().toISOString();
  },
  completeWednesdayExecution: (state: Record<string, any>) => {
    state.plan.status = 'completed';
    state.plan.lastUpdated = new Date().toISOString();
  },

  // Zoe's requirement updates
  updateRequirementStatus: (state: Record<string, any>, action: { payload: any }) => {
    const { workflowId, status, completionPercent, notes } = action.payload;
    // eslint-disable-next-line security/detect-object-injection
    if (state.zoe.requirements[workflowId]) {
      // eslint-disable-next-line security/detect-object-injection
      state.zoe.requirements[workflowId].status = status;
      // eslint-disable-next-line security/detect-object-injection
      state.zoe.requirements[workflowId].completionPercent = completionPercent || 0;
      // eslint-disable-next-line security/detect-object-injection
      if (notes) state.zoe.requirements[workflowId].notes = notes;
    }
  },
  recordZoeApprovedChange: (state: Record<string, any>, action: { payload: any }) => {
    const { changeDescription, reason, timestamp } = action.payload;
    state.zoe.approvedChanges.push({
      id: `change-${Date.now()}`,
      description: changeDescription,
      reason,
      approvedAt: timestamp || new Date().toISOString(),
      approvedBy: 'Zoe',
    });
  },
  updateMetricActual: (state: Record<string, any>, action: { payload: any }) => {
    const { metricKey, actual, status } = action.payload;
    // eslint-disable-next-line security/detect-object-injection
    if (state.zoe.metrics[metricKey]) {
      // eslint-disable-next-line security/detect-object-injection
      state.zoe.metrics[metricKey].actual = actual;
      // eslint-disable-next-line security/detect-object-injection
      state.zoe.metrics[metricKey].status = status || 'tested';
    }
  },

  // Aurora's monitoring updates
  updateVercelMetrics: (state: Record<string, any>, action: { payload: any }) => {
    const { buildTime, errorRate, uptime, deploymentStatus } = action.payload;
    state.aurora.monitoring.vercel.status = 'checked';
    state.aurora.monitoring.vercel.buildTime = buildTime;
    state.aurora.monitoring.vercel.errorRate = errorRate;
    state.aurora.monitoring.vercel.uptime = uptime;
    state.aurora.monitoring.vercel.deploymentStatus = deploymentStatus;
    state.aurora.monitoring.vercel.lastCheck = new Date().toISOString();
    if (!state.aurora.monitoring.vercel.history) state.aurora.monitoring.vercel.history = [];
    state.aurora.monitoring.vercel.history.push({
      timestamp: new Date().toISOString(),
      buildTime,
      errorRate,
      uptime,
    });
  },
  updateMongoDBMetrics: (state: Record<string, any>, action: { payload: any }) => {
    const { queryPerformance, connections, storage, indexHealth } = action.payload;
    state.aurora.monitoring.mongodb.status = 'checked';
    state.aurora.monitoring.mongodb.queryPerformance = queryPerformance;
    state.aurora.monitoring.mongodb.connections = connections;
    state.aurora.monitoring.mongodb.storage = storage;
    state.aurora.monitoring.mongodb.indexHealth = indexHealth;
    state.aurora.monitoring.mongodb.lastCheck = new Date().toISOString();
    if (!state.aurora.monitoring.mongodb.history) state.aurora.monitoring.mongodb.history = [];
    state.aurora.monitoring.mongodb.history.push({
      timestamp: new Date().toISOString(),
      queryPerformance,
      connections,
      storage,
    });
  },
  updateAPIEndpointStatus: (state: Record<string, any>, action: { payload: any }) => {
    const { endpoint, status, responseTime, errorRate } = action.payload;
    const apiEndpoint = state.aurora.monitoring.apiEndpoints.find(
      (e: any) => e.endpoint === endpoint
    );
    if (apiEndpoint) {
      apiEndpoint.status = status;
      apiEndpoint.responseTime = responseTime;
      apiEndpoint.errorRate = errorRate;
    }
  },
  updateServiceHealth: (state: Record<string, any>, action: { payload: any }) => {
    const { service, health, responseTime } = action.payload;
    const svc = state.aurora.monitoring.services.find((s: any) => s.service === service);
    if (svc) {
      svc.status = 'checked';
      svc.health = health;
      svc.responseTime = responseTime;
    }
  },

  // Findings & issues
  addCriticalIssue: (state: Record<string, any>, action: { payload: any }) => {
    const { issue, severity, component, timestamp } = action.payload;
    state.aurora.findings.criticalIssues.push({
      id: `issue-${Date.now()}`,
      issue,
      severity,
      component,
      reportedAt: timestamp || new Date().toISOString(),
      reportedBy: 'Aurora',
      status: 'open',
      resolution: null,
    });
    state.ui.criticalAlertCount += 1;
  },
  addBlocker: (state: Record<string, any>, action: { payload: any }) => {
    const { blocker, impact, component, timestamp } = action.payload;
    state.aurora.findings.blockers.push({
      id: `blocker-${Date.now()}`,
      blocker,
      impact,
      component,
      reportedAt: timestamp || new Date().toISOString(),
      reportedBy: 'Aurora',
      status: 'open',
      resolution: null,
    });
  },
  addPerformanceAlert: (state: Record<string, any>, action: { payload: any }) => {
    const { alert, metric, threshold, actual, timestamp } = action.payload;
    state.aurora.findings.performanceAlerts.push({
      id: `perf-${Date.now()}`,
      alert,
      metric,
      threshold,
      actual,
      reportedAt: timestamp || new Date().toISOString(),
      reportedBy: 'Aurora',
      severity: actual > threshold * 1.5 ? 'critical' : 'warning',
    });
  },

  // Escalations
  createEscalation: (state: Record<string, any>, action: { payload: any }) => {
    const { title, description, severity, linkedIssue, recommendedAction } = action.payload;
    const escalation = {
      id: `esc-${Date.now()}`,
      title,
      description,
      severity, // low, medium, high, critical
      linkedIssue,
      recommendedAction,
      createdAt: new Date().toISOString(),
      createdBy: 'Aurora',
      status: 'open',
      zoeNotified: false,
      zoeResponse: null,
      resolvedAt: null,
    };
    state.escalations.active.push(escalation);
    state.ui.notificationCount += 1;
  },
  notifyZoe: (state: Record<string, any>, action: { payload: any }) => {
    const { escalationId } = action.payload;
    const escalation = state.escalations.active.find((e: any) => e.id === escalationId);
    if (escalation) {
      escalation.zoeNotified = true;
      escalation.notifiedAt = new Date().toISOString();
    }
  },
  resolveEscalation: (state: Record<string, any>, action: { payload: any }) => {
    const { escalationId, resolution, resolvedBy } = action.payload;
    const escalation = state.escalations.active.find((e: any) => e.id === escalationId);
    if (escalation) {
      escalation.status = 'resolved';
      escalation.zoeResponse = resolution;
      escalation.resolvedAt = new Date().toISOString();
      escalation.resolvedBy = resolvedBy || 'Zoe';
      state.escalations.history.push(escalation);
      state.escalations.active = state.escalations.active.filter((e: any) => e.id !== escalationId);
      state.ui.notificationCount = Math.max(0, state.ui.notificationCount - 1);
    }
  },

  // Timeline tracking
  startMorningSession: (state: Record<string, any>) => {
    state.timeline.morningSession.startTime = new Date().toISOString();
    state.timeline.morningSession.status = 'in_progress';
  },
  completeMorningSession: (state: Record<string, any>, action: { payload: any }) => {
    state.timeline.morningSession.endTime = new Date().toISOString();
    state.timeline.morningSession.status = 'completed';
    state.timeline.morningSession.progress = action.payload.progress || 0;
  },
  startAfternoonSession: (state: Record<string, any>) => {
    state.timeline.afternoonSession.startTime = new Date().toISOString();
    state.timeline.afternoonSession.status = 'in_progress';
  },
  completeAfternoonSession: (state: Record<string, any>, action: { payload: any }) => {
    state.timeline.afternoonSession.endTime = new Date().toISOString();
    state.timeline.afternoonSession.status = 'completed';
    state.timeline.afternoonSession.progress = action.payload.progress || 0;
  },
  recordTaskCompletion: (state: Record<string, any>, action: { payload: any }) => {
    const { sessionKey, taskId, taskName } = action.payload;
    // eslint-disable-next-line security/detect-object-injection
    if (state.timeline[sessionKey]) {
      // eslint-disable-next-line security/detect-object-injection
      state.timeline[sessionKey].completedTasks.push({
        id: taskId,
        name: taskName,
        completedAt: new Date().toISOString(),
      });
    }
  },

  // Knowledge base
  loadPlanContent: (state: Record<string, any>, action: { payload: any }) => {
    state.knowledgeBase.plan.content = action.payload;
    state.knowledgeBase.plan.lastLoaded = new Date().toISOString();
  },

  // UI state
  setActiveTab: (state: Record<string, any>, action: { payload: any }) => {
    state.ui.activeTab = action.payload;
  },
  toggleMetricsPanel: (state: Record<string, any>) => {
    state.ui.showMetricsPanel = !state.ui.showMetricsPanel;
  },
};
