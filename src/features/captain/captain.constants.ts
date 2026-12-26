export const CAPTAIN_LABELS = {
  loading: 'Loading Captain Workspace...',
  loadError: 'Unable to load Captain Workspace.',
  fiveKeyTitle: '5-Key Inventory Unlocker (DAMAC Hills 2)',
  tasksTitle: 'Assigned DAMAC Hills 2 Tasks',
  noTasks: 'No pending DH2 verification tasks.',
  profileTitle: 'Captain Profile & Escalation',
  verifyFailedFallback: 'Verification failed. Ensure all 5 keys match.',
} as const;

export const CAPTAIN_API_ROUTES = {
  DASHBOARD: '/api/captain/dashboard',
  VERIFY_UNLOCK: '/api/captain/verify-unlock',
  PROFILE: '/api/captain/profile',
  leadAvailability: (leadId: string) =>
    `/api/captain/leads/${encodeURIComponent(leadId)}/availability`,
} as const;

export const WHATSAPP_WA_ME_BASE_URL = 'https://wa.me';
