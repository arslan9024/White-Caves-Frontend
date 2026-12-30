// src/pages/serverStatus/serverStatusNav.fp.ts
export type ServerStatusActiveTab =
  | 'overview'
  | 'tui'
  | 'stream'
  | 'role-approvals'
  | 'linda-nina'
  | 'whatsapp-fleet'
  | 'leads'
  | 'ontology'
  | 'action-queues';

export function resolveServerStatusTab(section: string): ServerStatusActiveTab {
  if (section === 'tui-console' || section === 'tui') return 'tui';
  if (section === 'stream') return 'stream';
  if (section === 'role-approvals') return 'role-approvals';
  if (section === 'linda-nina') return 'linda-nina';
  if (section === 'whatsapp-fleet') return 'whatsapp-fleet';
  if (section === 'leads') return 'leads';
  if (section === 'ontology') return 'ontology';
  if (section === 'action-queues') return 'action-queues';
  return 'overview';
}

export function resolveServerStatusRoute(id: string): string {
  const base = '/dashboard/server-status';
  if (id === 'aicc-sanctum') return '/aicc-sanctum';
  if (id === 'tui') return `${base}/tui-console`;
  if (id === 'stream') return `${base}/stream`;
  if (id === 'role-approvals') return `${base}/role-approvals`;
  if (id === 'whatsapp-fleet') return `${base}/whatsapp-fleet`;
  if (id === 'leads') return `${base}/leads`;
  if (id === 'objects') return `${base}/ontology/objects`;
  if (id === 'ontology') return `${base}/ontology`;
  if (id === 'ontology-objects') return `${base}/ontology/objects`;
  if (id === 'ontology-actors') return `${base}/ontology/actors`;
  if (id === 'ontology-actions') return `${base}/ontology/actions`;
  if (id === 'action-queues') return `${base}/action-queues`;
  if (id === 'linda-nina') return `${base}/linda-nina/inbox`;
  if (id.startsWith('linda-nina-')) {
    return `${base}/linda-nina/${id.replace('linda-nina-', '')}`;
  }
  if (id === 'linda-campaigns' || id === 'live-campaign-monitor' || id === 'campaign-results') {
    return `${base}/tui-console/tui-campaigns/${id}`;
  }
  if (id.startsWith('tui-')) return `${base}/tui-console/${id}`;
  if (id === 'overview') return `${base}/overview`;
  return `${base}/overview/${id}`;
}

export function resolveActivePublicItemId(
  activeTab: ServerStatusActiveTab,
  selectedServiceId: string | null,
  subId: string | null,
  selectedMetricId: string | null
): string {
  if (activeTab === 'tui') return selectedServiceId ?? 'tui';
  if (activeTab === 'stream') return 'stream';
  if (activeTab === 'role-approvals') return 'role-approvals';
  if (activeTab === 'linda-nina') return subId ? `linda-nina-${subId}` : 'linda-nina';
  if (activeTab === 'ontology') return subId ? `ontology-${subId}` : 'ontology';
  if (activeTab === 'whatsapp-fleet') return 'whatsapp-fleet';
  if (activeTab === 'leads') return 'leads';
  if (activeTab === 'action-queues') return 'action-queues';
  return selectedMetricId ?? 'overview';
}
