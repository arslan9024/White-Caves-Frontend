import { describe, expect, it } from 'vitest';
import { resolveRouteTier } from './routeTier.fp';

const TEST_ORIGINS = {
  web: 'https://whitecaves.ae',
  frontend: 'https://crm.whitecaves.ae',
} as const;

describe('resolveRouteTier', () => {
  it('redirects PUBLIC routes on frontend to white-caves-web', () => {
    const res = resolveRouteTier('/about', 'white-caves-frontend', 'EMPLOYEE', TEST_ORIGINS);
    expect(res.ok).toBe(true);
    expect(res.status).toBe('REDIRECT_WEB');
    expect(res.data?.targetUrl).toBe('https://whitecaves.ae/about');
  });

  it('redirects INTERNAL routes on web to white-caves-frontend (e.g. Mr. Jerry)', () => {
    const res = resolveRouteTier(
      '/employee/workspace',
      'white-caves-web',
      'EMPLOYEE',
      TEST_ORIGINS
    );
    expect(res.ok).toBe(true);
    expect(res.status).toBe('REDIRECT_FRONTEND');
    expect(res.data?.targetUrl).toBe('https://crm.whitecaves.ae/employee/workspace');
  });

  it('allows CONFIDENTIAL routes (AICC-Sanctum) for MD-01 only', () => {
    const mdRes = resolveRouteTier('/md/aicc-sanctum', 'white-caves-frontend', 'MD', TEST_ORIGINS);
    expect(mdRes.ok).toBe(true);
    expect(mdRes.status).toBe('ALLOW');

    const staffRes = resolveRouteTier(
      '/md/aicc-sanctum',
      'white-caves-frontend',
      'EMPLOYEE',
      TEST_ORIGINS
    );
    expect(staffRes.ok).toBe(false);
    expect(staffRes.status).toBe('FORBIDDEN_CONFIDENTIAL');
  });
});
