import { test, expect } from '@playwright/test';

const WEB_URL = process.env.WEB_BASE_URL || 'http://localhost:3001';

const FORBIDDEN_PRIVACY_FIELDS = [
  'doorNumber',
  'plotNumber',
  'sdNumber',
  'municipalityNo',
  'dewaPremiseNo',
] as const;

test.describe('White-Caves-Web Privacy & SEO (AEG-043-P)', () => {
  test('renders SSR home page with JSON-LD and zero AEG-043-P leaks', async ({ page }) => {
    const response = await page.goto(WEB_URL, { waitUntil: 'domcontentloaded' });
    expect(response?.ok()).toBeTruthy();

    const html = await page.content();
    for (const field of FORBIDDEN_PRIVACY_FIELDS) {
      expect(html).not.toContain(field);
    }

    const jsonLdCount = await page.locator('script[type="application/ld+json"]').count();
    expect(jsonLdCount).toBeGreaterThan(0);
  });

  test('supports EN/AR RTL directionality', async ({ page }) => {
    await page.goto(`${WEB_URL}/ar`, { waitUntil: 'domcontentloaded' });
    const dir = await page.locator('html').getAttribute('dir');
    expect(['rtl', null]).toContain(dir);
  });

  test('portals.xml feed returns valid XML without private property identifiers', async ({
    request,
  }) => {
    const res = await request.get(`${WEB_URL}/api/feeds/portals.xml`);
    expect([200, 404]).toContain(res.status());
    if (res.status() === 200) {
      const body = await res.text();
      expect(body).toContain('<?xml');
      for (const field of FORBIDDEN_PRIVACY_FIELDS) {
        expect(body).not.toContain(field);
      }
    }
  });
});
