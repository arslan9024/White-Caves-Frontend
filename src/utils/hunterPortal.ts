export type PortalSubdomain = 'hunter' | 'employee' | 'executive';

export function detectPortalSubdomain(
  hostname: string = typeof window !== 'undefined' ? window.location.hostname : '',
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): PortalSubdomain {
  const params = new URLSearchParams(search);
  const portalParam = params.get('portal')?.toLowerCase();
  if (portalParam === 'hunter' || portalParam === 'captain') return 'hunter';
  if (portalParam === 'employee') return 'employee';

  const host = hostname.toLowerCase();
  if (host.startsWith('hunter.') || host.startsWith('captain.')) return 'hunter';
  if (host.startsWith('employee.')) return 'employee';
  return 'executive';
}

export function isHunterPortalAccessAllowed(role: string, portal: PortalSubdomain): boolean {
  if (role === 'ROLE_HUNTER') {
    return portal === 'hunter';
  }
  return true;
}
