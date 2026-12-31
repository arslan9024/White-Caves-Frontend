import { describe, it, expect, beforeEach } from 'vitest';
import { buildSsoHandoffUrl, parseSsoHandoffHash } from './ssoHandoff.fp';

describe('ssoHandoff.fp', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'location', {
      value: {
        origin: 'https://auth.whitecaves.com',
        hostname: 'auth.whitecaves.com',
      },
      writable: true,
    });
  });

  describe('buildSsoHandoffUrl', () => {
    it('attaches #wc_sso= hash fragment for cross-origin URL and round-trips with parseSsoHandoffHash', () => {
      const user = {
        id: 'jerry-1',
        email: 'agent.two.whitecaves@gmail.com',
        role: 'CAPTAIN',
        name: 'Jerry — White Caves',
      };
      const result = buildSsoHandoffUrl(
        'https://employee.whitecaves.com/dashboard',
        'jwt-token-123',
        user
      );

      expect(result.startsWith('https://employee.whitecaves.com/dashboard#wc_sso=')).toBe(true);

      const parsed = new URL(result);
      const decoded = parseSsoHandoffHash(parsed.hash);
      expect(decoded).toEqual({ token: 'jwt-token-123', user });
    });

    it('returns targetUrl unchanged when token or user is missing/invalid', () => {
      const target = 'https://employee.whitecaves.com/captain';
      expect(buildSsoHandoffUrl(target, null, { id: '1' })).toBe(target);
      expect(buildSsoHandoffUrl(target, '', { id: '1' })).toBe(target);
      expect(buildSsoHandoffUrl(target, 'tok', null)).toBe(target);
      expect(buildSsoHandoffUrl(target, 'tok', 'not-an-object')).toBe(target);
    });

    it('returns targetUrl unchanged when targetUrl has the same origin as window.location.origin', () => {
      const sameOrigin = 'https://auth.whitecaves.com/signin';
      expect(buildSsoHandoffUrl(sameOrigin, 'tok', { id: '1' })).toBe(sameOrigin);
    });

    it('returns targetUrl unchanged for invalid URLs', () => {
      expect(buildSsoHandoffUrl('not a valid url', 'tok', { id: '1' })).toBe('not a valid url');
    });
  });

  describe('parseSsoHandoffHash', () => {
    it('returns null for empty, non-matching, or malformed hashes', () => {
      expect(parseSsoHandoffHash('')).toBeNull();
      expect(parseSsoHandoffHash('#other=123')).toBeNull();
      expect(parseSsoHandoffHash('#wc_sso=')).toBeNull();
      expect(parseSsoHandoffHash('#wc_sso=!!!not-base64!!!')).toBeNull();
    });

    it('returns null when decoded payload lacks a valid token or user object', () => {
      const noToken = btoa(JSON.stringify({ user: { id: '1' } }));
      const noUser = btoa(JSON.stringify({ token: 'tok' }));
      expect(parseSsoHandoffHash(`#wc_sso=${noToken}`)).toBeNull();
      expect(parseSsoHandoffHash(`#wc_sso=${noUser}`)).toBeNull();
    });
  });
});
