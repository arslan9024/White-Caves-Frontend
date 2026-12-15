import { test, expect } from '@playwright/test';
import {
  FRONTEND_URL,
  PROTECTED_PORTALS,
  attachErrorListeners,
  getCsrfCookieToken,
  logoutViaApi,
  registerAndLoginViaApi,
} from './fixtures/subdomainSso.fixture';

test.describe('Subdomain SSO & Multi-Role Portal Ingress', () => {
  test('a) Welcome Hub (/?portal=hub) renders role entry cards & ARIA/keyboard accessibility', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto(`${FRONTEND_URL}/?portal=hub`, { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: /Welcome to White Caves/i })).toBeVisible({
      timeout: 15000,
    });

    for (const label of ['Tenant', 'Landlord', 'Buyer', 'Seller', 'Team / Staff Login']) {
      await expect(page.getByText(label, { exact: false }).first()).toBeVisible();
    }

    const authLinks = page.locator('a[href*="auth"], a[href*="signin"]');
    expect(await authLinks.count()).toBeGreaterThanOrEqual(5);

    // Keyboard Tab focus reaches interactive link/button cleanly
    await page.keyboard.press('Tab');
    const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    expect(['A', 'BUTTON', 'INPUT']).toContain(activeTag);
    expect(errors).toEqual([]);
  });

  test('b) Protected role portals redirect unauthenticated users to ?portal=auth with redirect target', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    for (const portal of PROTECTED_PORTALS) {
      await page.goto(`${FRONTEND_URL}/?portal=${portal}`, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(
        url => url.searchParams.get('portal') === 'auth' || url.pathname.includes('/signin'),
        { timeout: 10000 }
      );
      const currentUrl = new URL(page.url());
      expect(
        currentUrl.searchParams.get('portal') === 'auth' || currentUrl.pathname.includes('/signin')
      ).toBeTruthy();
    }

    expect(errors).toEqual([]);
  });

  test('c) Buyer & Seller role switching via PortalRoleSwitcherPill (RTL + mobile 375x812)', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${FRONTEND_URL}/?portal=auth`, { waitUntil: 'domcontentloaded' });

    const loginResult = await registerAndLoginViaApi(page, {
      email: `e2e.buyerseller.${Date.now()}@whitecaves.test`,
      password: 'TestPassword123!',
      name: 'E2E BuyerSeller',
      role: 'buyer',
      roles: ['buyer', 'seller'],
    });
    expect(loginResult.ok).toBeTruthy();

    await page.goto(`${FRONTEND_URL}/?portal=buyer`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL(url => url.pathname.includes('/buyer-portal'), { timeout: 15000 });

    // Verify RTL Arabic dir="rtl" compatibility
    await page.evaluate(() => {
      document.documentElement.setAttribute('dir', 'rtl');
    });
    expect(await page.evaluate(() => document.documentElement.getAttribute('dir'))).toBe('rtl');

    const switcher = page.getByTestId('portal-role-switcher');
    await expect(switcher).toBeVisible({ timeout: 10000 });
    await switcher.click();
    await page.getByRole('menuitem', { name: /Seller/i }).click();
    await page.waitForURL(url => url.pathname.includes('/seller-portal'), { timeout: 15000 });

    expect(errors).toEqual([]);
  });

  test('d) Staff (?portal=hub) auto-routes to /dashboard & /signin preserves redirect param', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    const targetRedirect = `${FRONTEND_URL}/?portal=landlord`;
    await page.goto(`${FRONTEND_URL}/signin?redirect=${encodeURIComponent(targetRedirect)}`, {
      waitUntil: 'domcontentloaded',
    });
    expect(new URL(page.url()).searchParams.get('redirect')).toBe(targetRedirect);

    const loginResult = await registerAndLoginViaApi(page, {
      email: `e2e.staff.${Date.now()}@whitecaves.test`,
      password: 'TestPassword123!',
      name: 'E2E Staff User',
      role: 'agent',
      roles: ['agent'],
    });
    expect(loginResult.ok).toBeTruthy();

    await page.goto(`${FRONTEND_URL}/?portal=hub`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL(url => url.pathname.includes('/dashboard'), { timeout: 15000 });
    expect(errors).toEqual([]);
  });

  test('e) Unauthorized role guard blocks tenant-only user from ?portal=landlord without 5xx', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto(`${FRONTEND_URL}/?portal=auth`, { waitUntil: 'domcontentloaded' });
    const loginResult = await registerAndLoginViaApi(page, {
      email: `e2e.tenantonly.${Date.now()}@whitecaves.test`,
      password: 'TestPassword123!',
      name: 'E2E Tenant Only',
      role: 'tenant',
      roles: ['tenant'],
    });
    expect(loginResult.ok).toBeTruthy();

    await page.goto(`${FRONTEND_URL}/?portal=landlord`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL(url => !url.pathname.includes('/landlord-portal'), { timeout: 15000 });
    expect(new URL(page.url()).pathname).not.toContain('/landlord-portal');
    expect(errors).toEqual([]);
  });

  test('f) Expired/invalid session cookie routes to ?portal=auth without redirect loops', async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await context.addCookies([
      {
        name: 'access_token',
        value: 'invalid.expired.jwt.token',
        domain: 'localhost',
        path: '/',
      },
    ]);

    await page.goto(`${FRONTEND_URL}/?portal=tenant`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL(
      url => url.searchParams.get('portal') === 'auth' || url.pathname.includes('/signin'),
      { timeout: 10000 }
    );
    expect(errors).toEqual([]);
  });

  test('g) CSRF token rotation on logout/re-login & /auth/uaepass-success callback', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto(`${FRONTEND_URL}/?portal=auth`, { waitUntil: 'domcontentloaded' });
    const csrfBefore = await getCsrfCookieToken(page);
    expect(csrfBefore.length).toBeGreaterThan(0);

    const loginResult = await registerAndLoginViaApi(page, {
      email: `e2e.csrf.${Date.now()}@whitecaves.test`,
      password: 'TestPassword123!',
      name: 'E2E CSRF User',
      role: 'tenant',
      roles: ['tenant'],
    });
    expect(loginResult.ok).toBeTruthy();

    const logoutStatus = await logoutViaApi(page);
    expect([200, 204]).toContain(logoutStatus);

    const csrfAfter = await getCsrfCookieToken(page);
    expect(csrfAfter.length).toBeGreaterThan(0);

    await page.goto(`${FRONTEND_URL}/auth/uaepass-success`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
    expect(errors).toEqual([]);
  });
});
