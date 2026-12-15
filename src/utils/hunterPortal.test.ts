import { describe, it, expect } from 'vitest';
import { detectPortalSubdomain, isHunterPortalAccessAllowed } from './hunterPortal';

describe('hunterPortal subdomain & RBAC', () => {
  it('detects hunter.whitecaves.com, captain.whitecaves.com and ?portal=hunter|captain', () => {
    expect(detectPortalSubdomain('hunter.whitecaves.com', '')).toBe('hunter');
    expect(detectPortalSubdomain('captain.whitecaves.com', '')).toBe('hunter');
    expect(detectPortalSubdomain('localhost', '?portal=hunter')).toBe('hunter');
    expect(detectPortalSubdomain('localhost', '?portal=captain')).toBe('hunter');
    expect(detectPortalSubdomain('employee.whitecaves.com', '')).toBe('employee');
    expect(detectPortalSubdomain('whitecaves.com', '')).toBe('executive');
  });

  it('restricts ROLE_HUNTER to hunter portal only', () => {
    expect(isHunterPortalAccessAllowed('ROLE_HUNTER', 'hunter')).toBe(true);
    expect(isHunterPortalAccessAllowed('ROLE_HUNTER', 'employee')).toBe(false);
    expect(isHunterPortalAccessAllowed('ROLE_HUNTER', 'executive')).toBe(false);
    expect(isHunterPortalAccessAllowed('ROLE_MD_FLOOR13', 'executive')).toBe(true);
  });
});
