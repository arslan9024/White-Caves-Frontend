import { describe, it, expect } from 'vitest';
import {
  resolvePortalFromHost,
  buildAuthGatewayUrl,
  resolvePostLoginDestination,
  sanitizeRedirectUrl,
  isTrustedWhiteCavesOrigin,
  AUTH_GATEWAY_ORIGIN,
  HUB_ORIGIN,
} from './subdomainRole.fp';

describe('subdomainRole.fp', () => {
  it('maps app.whitecaves.com to hub and auth.whitecaves.com to auth', () => {
    expect(resolvePortalFromHost('app.whitecaves.com')).toBe('hub');
    expect(resolvePortalFromHost('auth.whitecaves.com')).toBe('auth');
  });

  it('maps role subdomains to their respective portal roles', () => {
    expect(resolvePortalFromHost('tenant.whitecaves.com')).toBe('tenant');
    expect(resolvePortalFromHost('landlord.whitecaves.com')).toBe('landlord');
    expect(resolvePortalFromHost('buyer.whitecaves.com')).toBe('buyer');
    expect(resolvePortalFromHost('seller.whitecaves.com')).toBe('seller');
  });

  it('supports ?portal=<role> query override on localhost and 127.0.0.1', () => {
    expect(resolvePortalFromHost('localhost', '?portal=tenant')).toBe('tenant');
    expect(resolvePortalFromHost('127.0.0.1', '?portal=landlord')).toBe('landlord');
    expect(resolvePortalFromHost('localhost', '?portal=unknown')).toBe('hub');
  });

  it('builds valid auth.whitecaves.com SSO gateway URLs for roles and trusted origins', () => {
    expect(buildAuthGatewayUrl('tenant')).toBe(
      `${AUTH_GATEWAY_ORIGIN}?redirect=${encodeURIComponent('https://tenant.whitecaves.com')}`
    );
    expect(buildAuthGatewayUrl('https://buyer.whitecaves.com/saved', true)).toBe(
      `${AUTH_GATEWAY_ORIGIN}?redirect=${encodeURIComponent('https://buyer.whitecaves.com/saved')}`
    );
    // Untrusted external origin falls back to HUB_ORIGIN
    expect(buildAuthGatewayUrl('https://evil.example.com', true)).toBe(
      `${AUTH_GATEWAY_ORIGIN}?redirect=${encodeURIComponent(HUB_ORIGIN)}`
    );
  });

  it('resolves post-login destination for client roles and staff while rejecting untrusted redirects', () => {
    expect(
      resolvePostLoginDestination({ userRoles: ['tenant'], defaultRole: 'tenant', isProd: true })
    ).toBe('https://tenant.whitecaves.com');

    expect(resolvePostLoginDestination({ userRoles: ['landlord'], isProd: true })).toBe(
      'https://landlord.whitecaves.com'
    );

    expect(resolvePostLoginDestination({ userRoles: ['buyer'], isProd: true })).toBe(
      'https://buyer.whitecaves.com'
    );

    expect(resolvePostLoginDestination({ userRoles: ['seller'], isProd: true })).toBe(
      'https://seller.whitecaves.com'
    );

    expect(
      resolvePostLoginDestination({
        userRoles: ['agent', 'admin'],
        defaultRole: 'agent',
        isProd: true,
      })
    ).toBe('https://agent.whitecaves.com');

    // Rejects untrusted external redirect URLs
    expect(
      resolvePostLoginDestination({
        userRoles: ['tenant'],
        redirectParam: 'https://evil.com/phish',
        isProd: true,
      })
    ).toBe('https://tenant.whitecaves.com');

    expect(isTrustedWhiteCavesOrigin('//evil.com', true)).toBe(false);
    expect(isTrustedWhiteCavesOrigin('javascript:alert(1)', true)).toBe(false);
  });

  it('routes captain.whitecaves.com and ACTING_CAPTAIN/HUNTER roles to https://employee.whitecaves.com/captain', () => {
    expect(resolvePortalFromHost('captain.whitecaves.com', '')).toBe('captain');
    expect(resolvePortalFromHost('localhost', '?portal=captain')).toBe('captain');
    expect(
      resolvePostLoginDestination({
        userRoles: ['ACTING_CAPTAIN'],
        defaultRole: 'ACTING_CAPTAIN',
        isProd: true,
      })
    ).toBe('https://employee.whitecaves.com/captain');
    expect(
      resolvePostLoginDestination({
        userRoles: ['HUNTER'],
        isProd: true,
      })
    ).toBe('https://employee.whitecaves.com/captain');
  });

  it('unwraps nested redirect params, rejects /signin or /auth loops, and caps >512 chars', () => {
    const nested =
      'https://auth.whitecaves.com?redirect=' +
      encodeURIComponent(
        'https://auth.whitecaves.com/signin?redirect_uri=' +
          encodeURIComponent('https://app.whitecaves.com/dashboard')
      );
    expect(sanitizeRedirectUrl(nested, true)).toBe('https://app.whitecaves.com/dashboard');
    expect(sanitizeRedirectUrl('https://app.whitecaves.com/signin', true)).toBeNull();
    expect(sanitizeRedirectUrl('https://app.whitecaves.com/auth/callback', true)).toBeNull();
    const longUrl = `https://app.whitecaves.com/dashboard?q=${'a'.repeat(600)}`;
    expect(sanitizeRedirectUrl(longUrl, true)).toBe('https://app.whitecaves.com');
  });
});
