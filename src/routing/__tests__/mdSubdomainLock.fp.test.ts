// src/routing/__tests__/mdSubdomainLock.fp.test.ts
import { describe, expect, it } from 'vitest';
import { resolveRoleDashboardUrl } from '../../utils/authRedirect.fp';
import { evaluateMdSubdomainAccess } from '../mdSubdomainLock.fp';

describe('mdSubdomainLock.fp', () => {
  it('routes MANAGING_DIRECTOR Google login exclusively to https://md.whitecaves.com', () => {
    expect(resolveRoleDashboardUrl('MANAGING_DIRECTOR')).toBe('https://md.whitecaves.com');
    expect(resolveRoleDashboardUrl('md')).toBe('https://md.whitecaves.com');
  });

  it('allows MANAGING_DIRECTOR on /aicc-sanctum and /white-caves-hq', () => {
    expect(evaluateMdSubdomainAccess('MANAGING_DIRECTOR', '/aicc-sanctum')).toEqual({
      allowed: true,
      statusCode: 200,
    });
    expect(evaluateMdSubdomainAccess('MANAGING_DIRECTOR', '/white-caves-hq')).toEqual({
      allowed: true,
      statusCode: 200,
    });
  });

  it.each(['CAPTAIN', 'AGENT', 'TENANT', 'LANDLORD', 'EMPLOYEE'])(
    'rejects non-MD role %s on /aicc-sanctum and /white-caves-hq with 403',
    role => {
      const sanctum = evaluateMdSubdomainAccess(role, '/aicc-sanctum');
      expect(sanctum.allowed).toBe(false);
      expect(sanctum.statusCode).toBe(403);

      const hq = evaluateMdSubdomainAccess(role, '/white-caves-hq');
      expect(hq.allowed).toBe(false);
      expect(hq.statusCode).toBe(403);
    }
  );
});
