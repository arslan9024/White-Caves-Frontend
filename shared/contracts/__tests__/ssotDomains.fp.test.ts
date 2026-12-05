import { describe, expect, it } from 'vitest';
import { LEAD_STATUS } from '../leadStatus.constants';
import {
  isActiveLeadStatus,
  isTerminalLeadStatus,
  isValidLeadStatus,
  normalizeLeadStatus,
} from '../leadStatus.fp';
import { RBAC_ROLES } from '../rbacPermissions.constants';
import { getRbacRoleWeight, hasMinimumRbacRole, isValidRbacRole } from '../rbacPermissions.fp';
import { API_ROUTES } from '../apiRoutes.constants';
import { buildApiRouteUrl } from '../apiRoutes.fp';

describe('SSOT Domain Contracts (AEG-046, AEG-047)', () => {
  it('validates and normalizes lead statuses', () => {
    expect(isValidLeadStatus(LEAD_STATUS.QUALIFIED)).toBe(true);
    expect(isValidLeadStatus('INVALID_STATUS')).toBe(false);
    expect(normalizeLeadStatus('viewing-scheduled')).toBe(LEAD_STATUS.VIEWING_SCHEDULED);
    expect(normalizeLeadStatus(undefined)).toBe(LEAD_STATUS.NEW);
    expect(isTerminalLeadStatus(LEAD_STATUS.CLOSED_WON)).toBe(true);
    expect(isActiveLeadStatus(LEAD_STATUS.NEW)).toBe(true);
  });

  it('evaluates RBAC role weights and hierarchy', () => {
    expect(isValidRbacRole(RBAC_ROLES.OWNER)).toBe(true);
    expect(isValidRbacRole('unknown')).toBe(false);
    expect(getRbacRoleWeight(RBAC_ROLES.OWNER)).toBe(100);
    expect(hasMinimumRbacRole(RBAC_ROLES.MANAGER, RBAC_ROLES.ADMIN)).toBe(true);
    expect(hasMinimumRbacRole(RBAC_ROLES.AGENT, RBAC_ROLES.MANAGER)).toBe(false);
  });

  it('builds API route URLs without double /api prefixes', () => {
    expect(buildApiRouteUrl(API_ROUTES.LEADS, '/api')).toBe('/api/leads');
    expect(buildApiRouteUrl(API_ROUTES.LEADS, 'http://localhost:5000/api', '123')).toBe(
      'http://localhost:5000/api/leads/123'
    );
  });
});
