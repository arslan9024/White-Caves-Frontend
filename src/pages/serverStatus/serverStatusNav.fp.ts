// src/pages/serverStatus/serverStatusNav.fp.ts
export type ServerStatusActiveTab =
  | 'overview'
  | 'tui'
  | 'stream'
  | 'role-approvals'
  | 'linda-nina'
  | 'objects'
  | 'ontology'
  | 'action-queues';

export function resolveServerStatusTab(section: string): ServerStatusActiveTab {
  if (section === 'tui-console' || section === 'tui') return 'tui';
  if (section === 'stream') return 'stream';
  if (section === 'role-approvals') return 'role-approvals';
  if (section === 'linda-nina') return 'linda-nina';
  if (section === 'objects') return 'objects';
  if (section === 'ontology') return 'ontology';
  if (section === 'action-queues') return 'action-queues';
  return 'overview';
}

export function resolveServerStatusRoute(id: string): string {
  if (id === 'aicc-sanctum') return '/aicc-sanctum';
  if (id === 'tui') return '/server-status/tui-console';
  if (id === 'stream') return '/server-status/stream';
  if (id === 'role-approvals') return '/server-status/role-approvals';
  if (id === 'objects') return '/server-status/objects';
  if (id === 'ontology') return '/server-status/ontology';
  if (id === 'ontology-objects') return '/server-status/ontology/objects';
  if (id === 'ontology-actors') return '/server-status/ontology/actors';
  if (id === 'ontology-actions') return '/server-status/ontology/actions';
  if (id === 'action-queues') return '/server-status/action-queues';
  if (id === 'linda-nina') return '/server-status/linda-nina/inbox';
  if (id.startsWith('linda-nina-')) {
    return `/server-status/linda-nina/${id.replace('linda-nina-', '')}`;
  }
  if (
    id === 'whatsapp-fleet' ||
    id === 'linda-campaigns' ||
    id === 'live-campaign-monitor' ||
    id === 'campaign-results'
  ) {
    return `/server-status/tui-console/tui-campaigns/${id}`;
  }
  if (id.startsWith('tui-')) return `/server-status/tui-console/${id}`;
  if (id === 'overview') return '/server-status/overview';
  return `/server-status/overview/${id}`;
}
