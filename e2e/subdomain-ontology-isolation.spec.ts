import { test, expect } from '@playwright/test';
import { SERVER_URL } from './fixtures/subdomainSso.fixture';

test.describe('AEGIS V6.0 Subdomain Nested Ontology Routing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/signin', { waitUntil: 'domcontentloaded' });
    const quickAccessBtn = page.getByRole('button', {
      name: /Quick Access: Sign in as Arslan Malik/i,
    });
    if (await quickAccessBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await quickAccessBtn.click();
      await expect(quickAccessBtn).toBeHidden({ timeout: 15000 });
    } else {
      await page.request.get(`${SERVER_URL}/api/auth/csrf`);
      const cookies = await page.context().cookies(SERVER_URL);
      const csrfToken = cookies.find(c => c.name === 'csrf_token')?.value ?? '';
      const syncRes = await page.request.post(`${SERVER_URL}/api/auth/firebase-sync`, {
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
        },
        data: {
          email: 'arslanmalikgoraha@gmail.com',
          firebaseUid: 'dev-google-arslan',
          displayName: 'Arslan Malik Bashir Ahmad',
          firebaseToken: `dev-google-token-${Date.now()}`,
        },
      });
      expect(syncRes.ok()).toBeTruthy();
      const syncJson = await syncRes.json();
      const token = syncJson?.data?.token;
      if (token) {
        await page.evaluate(t => {
          localStorage.setItem('token', t);
          localStorage.setItem('whitecaves_token', t);
        }, token);
      }
    }
  });

  test('md portal accesses aicc-sanctum canonical route with breadcrumb bar', async ({ page }) => {
    await page.goto('/aicc-sanctum/md-01/command-center?portal=md');
    await expect(page).toHaveURL(/\/aicc-sanctum\/md-01\/command-center/);
    await expect(page.getByText('aicc-sanctum')).toBeVisible();
    await expect(page.getByText('md-01')).toBeVisible();
  });

  test('captain portal accesses white-caves-hq canonical route', async ({ page }) => {
    await page.goto('/white-caves-hq/cap-01/team-overview?portal=captain');
    await expect(page).toHaveURL(/\/white-caves-hq\/cap-01\/team-overview/);
  });

  test('hunter portal is isolated from aicc-sanctum and redirected to white-caves-hq', async ({
    page,
  }) => {
    await page.goto('/aicc-sanctum/md-01/command-center?portal=hunter');
    await expect(page).toHaveURL(/\/white-caves-hq\//);
  });

  test('employee portal is isolated from aicc-sanctum and redirected to white-caves-hq', async ({
    page,
  }) => {
    await page.goto('/aicc-sanctum/md-01/command-center?portal=employee');
    await expect(page).toHaveURL(/\/white-caves-hq\//);
  });

  test('legacy flat routes redirect to canonical ontology routes', async ({ page }) => {
    await page.goto('/md/command-center?portal=md');
    await expect(page).toHaveURL(/\/aicc-sanctum\/md-01\/command-center/);

    await page.goto('/employee/workspace?portal=employee');
    await expect(page).toHaveURL(/\/white-caves-hq\/(emp-01|employee-hub)\/workspace/);
  });
});
