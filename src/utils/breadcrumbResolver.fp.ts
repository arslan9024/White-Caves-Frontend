// src/utils/breadcrumbResolver.fp.ts
import { CANONICAL_PORTS } from '../../shared/contracts/ports.constants';

export interface GlobalBreadcrumbSegment {
  id: string;
  label: string;
  route: string;
  isActive: boolean;
}

const SEGMENT_LABELS: Record<string, string> = {
  'server-status': 'Server Status',
  'status-server': 'Server Status',
  overview: 'Overview & Telemetry',
  'tui-console': 'TUI Console',
  tui: 'TUI Console',
  workbench: 'Split Workbench',
  'tui-workbench': 'Split Workbench',
  logs: 'Nodemon & Runtime Logs',
  'tui-logs': 'Nodemon & Runtime Logs',
  campaigns: 'Campaign & Linda Feed',
  'tui-campaigns': 'Campaign & Linda Feed',
  'whatsapp-fleet': 'WhatsApp Fleet Live',
  'linda-campaigns': 'Linda & DH2 Campaigns',
  'live-campaign-monitor': 'Live Campaign Monitor',
  'campaign-results': 'Campaign Results',
  'tui-command-bar': 'Sovereign Command Bar',
  'tui-server': `White Caves Server (:${CANONICAL_PORTS.server})`,
  'tui-crm': 'CRM Frontend (:3000)',
  'tui-web': 'Public Web Portal (:3001)',
  'tui-aegis': 'Aegis Control UI (:3333)',
  'tui-tunnel': 'Cloudflare Tunnel',
  stream: 'Live Socket.io Stream',
  overall: 'Overall Health',
  database: 'Database (Prisma)',
  tunnel: 'Cloudflare Tunnel',
  linda: 'Linda WhatsApp',
  dh2: 'DH2 Inventory & Queue',
  memory: 'Memory (RSS / Heap)',
  dashboard: 'Dashboard',
  dms: 'DMS',
  pms: 'PMS',
  tms: 'TMS',
  'aicc-sanctum': 'AICC-Sanctum',
};

function formatSegmentLabel(raw: string): string {
  const key = raw.toLowerCase();
  if (SEGMENT_LABELS[key]) return SEGMENT_LABELS[key];
  return raw
    .split('-')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function resolveBreadcrumbSegments(pathname: string): GlobalBreadcrumbSegment[] {
  const cleanPath = pathname.split('?')[0]?.split('#')[0] ?? '/';
  const parts = cleanPath.split('/').filter(Boolean);

  const segments: GlobalBreadcrumbSegment[] = [
    {
      id: 'root-hq',
      label: 'White Caves HQ',
      route: '/',
      isActive: parts.length === 0,
    },
  ];

  let acc = '';
  parts.forEach((part, idx) => {
    acc += `/${part}`;
    const isLast = idx === parts.length - 1;
    const route =
      part === 'server-status' || part === 'status-server'
        ? '/server-status/overview'
        : part === 'tui-console' || part === 'tui'
          ? '/server-status/tui-console/workbench'
          : acc;

    segments.push({
      id: `seg-${idx}-${part.toLowerCase()}`,
      label: formatSegmentLabel(part),
      route,
      isActive: isLast,
    });
  });

  return segments;
}

export function resolveParentRoute(segments: readonly GlobalBreadcrumbSegment[]): string {
  if (segments.length <= 1) return '/';
  return segments[segments.length - 2]?.route ?? '/';
}
