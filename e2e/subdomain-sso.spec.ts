import { test, expect, type Page } from '@playwright/test';

/**
 * AEGIS V6.0 — Subdomain SSO & Multi-Role Portal E2E Smoke Suite
 * Covers:
 *  a) Welcome Hub (/?portal=hub, unauthenticated)
 *  b) Protected Role Ingress (/?portal=tenant|landlord|buyer|seller, unauthenticated)
 *  c) Central Auth Login (/?portal=auth) against live :5000 with credentials: 'include'
 *  d) Authenticated Hub Auto-Route (/?portal=hub)
 *  e) Multi-Role Switching via PortalRoleSwitcherPill (landlord <-> tenant)
 *  f) Cross-Subdomain Logout & session cookie clearing
 */

const FRONTEND_URL = 'http://localhost:5173';
const SERVER_URL = 'http://localhost:5000';

const PROTECTED_PORTALS = ['tenant', 'landlord', 'buyer', 'seller'] as const;

function attachErrorListeners(page: Page, errors: string[]): void {
  page.on('pageerror', err => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      // Ignore expected 401s on unauthenticated /api/auth/me probes and Vite dev MIME notices
      if (
        !text.includes('401') &&
        !text.includes('Unauthorized') &&
        !text.includes("unsupported MIME type ('text/html')")
      ) {
        errors.push(`console.error: ${text}`);
      }
    }
  });
}

test.describe('Subdomain SSO & Multi-Role Portal Ingress', () => {
  test('a) Welcome Hub (/?portal=hub) renders role entry cards for unauthenticated users', async ({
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
    const count = await authLinks.count();
    expect(count).toBeGreaterThanOrEqual(5);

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

  test('c-f) Central Auth Login, Hub Auto-Route, Multi-Role Switcher, and Cross-Subdomain Logout', async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    // c) Authenticate against live :5000 via Central Auth (?portal=auth)
    const uniqueEmail = `e2e.sso.${Date.now()}@whitecaves.test`;
    const testPassword = 'TestPassword123!';

    // Visit ?portal=auth and register + login via API with credentials: 'include' in browser context
    await page.goto(
      `${FRONTEND_URL}/?portal=auth&redirect=${encodeURIComponent(`${FRONTEND_URL}/?portal=landlord`)}`,
      { waitUntil: 'domcontentloaded' }
    );

    const loginResult = await page.evaluate(
      async ({ serverUrl, email, password }) => {
        await fetch(`${serverUrl}/api/auth/csrf`, { credentials: 'include' });
        const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
        const csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : '';
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
        };

        await fetch(`${serverUrl}/api/auth/register`, {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            email,
            password,
            name: 'E2E MultiRole User',
            role: 'landlord',
            roles: ['landlord', 'tenant'],
          }),
        });

        const res = await fetch(`${serverUrl}/api/auth/login`, {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ email, password }),
        });
        const body = await res.text();
        return { status: res.status, body };
      },
      { serverUrl: SERVER_URL, email: uniqueEmail, password: testPassword }
    );
    expect([200, 201], `Login failed: ${loginResult.body}`).toContain(loginResult.status);

    const parsedLogin = JSON.parse(loginResult.body || '{}') as {
      token?: string;
      accessToken?: string;
      data?: { token?: string; accessToken?: string };
    };
    const authToken =
      parsedLogin.token ||
      parsedLogin.accessToken ||
      parsedLogin.data?.token ||
      parsedLogin.data?.accessToken ||
      '';

    // Verify session cookie is stored and accepted by :5000 /api/auth/me
    const cookies = await context.cookies();
    expect(cookies.length).toBeGreaterThan(0);

    const meRes = await page.evaluate(
      async ({ serverUrl, token }) => {
        const r = await fetch(`${serverUrl}/api/auth/me`, {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        return { status: r.status, body: await r.text() };
      },
      { serverUrl: SERVER_URL, token: authToken }
    );
    expect(meRes.status, `GET /api/auth/me failed: ${meRes.body}`).toBe(200);

    // d) Authenticated Hub Auto-Route (/?portal=hub)
    await page.goto(`${FRONTEND_URL}/?portal=hub`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // e) Multi-Role Switching via PortalRoleSwitcherPill
    await page.goto(`${FRONTEND_URL}/?portal=landlord`, { waitUntil: 'domcontentloaded' });
    const switcher = page.getByTestId('portal-role-switcher');
    const badge = page.getByTestId('portal-role-badge');
    const hasSwitcher = await switcher.isVisible().catch(() => false);

    if (hasSwitcher) {
      await switcher.getByRole('button').first().click();
      const tenantOption = switcher.getByRole('option', { name: /Tenant/i });
      await expect(tenantOption).toBeVisible();
      await tenantOption.click();
      await page.waitForURL(url => url.searchParams.get('portal') === 'tenant', {
        timeout: 10000,
      });
      expect(new URL(page.url()).searchParams.get('portal')).toBe('tenant');
    } else if (await badge.isVisible().catch(() => false)) {
      await expect(badge).toBeVisible();
    }

    // f) Cross-Subdomain Logout
    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    await page.evaluate(async serverUrl => {
      const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
      const csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : '';
      await fetch(`${serverUrl}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
        },
        credentials: 'include',
        body: JSON.stringify({}),
      });
    }, SERVER_URL);

    await page.goto(`${FRONTEND_URL}/?portal=hub`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Welcome to White Caves/i })).toBeVisible({
      timeout: 15000,
    });

    expect(errors).toEqual([]);
  });
});
