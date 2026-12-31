import { describe, it, expect } from 'vitest';
import {
  isAuthGatewayHost,
  validateReturnToUrl,
  resolveRoleDashboardUrl,
  buildAuthGatewayRedirectUrl,
} from './authRedirect.fp';

describe('authRedirect.fp', () => {
  it('detects auth.whitecaves.com and /auth/* routes', () => {
    expect(isAuthGatewayHost('auth.whitecaves.com', '/')).toBe(true);
    expect(isAuthGatewayHost('app.whitecaves.com', '/auth/callback')).toBe(true);
    expect(isAuthGatewayHost('app.whitecaves.com', '/dashboard')).toBe(false);
  });

  it('validates returnTo URLs strictly against whitecaves.com', () => {
    expect(validateReturnToUrl('https://app.whitecaves.com/deals', true)).toBe(
      'https://app.whitecaves.com/deals'
    );
    expect(validateReturnToUrl('https://evil.com', true)).toBeNull();
    expect(validateReturnToUrl('http://localhost:3000/deals', false)).toBe(
      'http://localhost:3000/deals'
    );
  });

  it('resolves role dashboard URLs and honors valid returnTo', () => {
    expect(resolveRoleDashboardUrl('md')).toBe('https://md.whitecaves.com');
    expect(resolveRoleDashboardUrl('landlord')).toBe('https://landlord.whitecaves.com');
    expect(resolveRoleDashboardUrl('tenant')).toBe('https://tenant.whitecaves.com');
    expect(resolveRoleDashboardUrl('employee')).toBe('https://employee.whitecaves.com');
    expect(
      resolveRoleDashboardUrl('employee', 'https://app.whitecaves.com/properties/123', true)
    ).toBe('https://app.whitecaves.com/properties/123');
    expect(
      resolveRoleDashboardUrl('captain', 'https://app.whitecaves.com/dashboard/profile', true)
    ).toBe('https://employee.whitecaves.com/captain');
    expect(resolveRoleDashboardUrl('hunter', 'https://employee.whitecaves.com/leads', true)).toBe(
      'https://employee.whitecaves.com/leads'
    );
  });

  it('builds auth gateway redirect URL with encoded returnTo', () => {
    expect(buildAuthGatewayRedirectUrl('https://app.whitecaves.com/deals?id=1')).toBe(
      'https://auth.whitecaves.com?returnTo=https%3A%2F%2Fapp.whitecaves.com%2Fdeals%3Fid%3D1'
    );
  });
});
