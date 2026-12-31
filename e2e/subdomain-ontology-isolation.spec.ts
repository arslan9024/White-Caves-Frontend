import { test, expect } from '@playwright/test';
import { registerAndLoginViaApi } from './fixtures/subdomainSso.fixture';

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
      const loginResult = await registerAndLoginViaApi(page, {
        email: `e2e.md.${Date.now()}@whitecaves.test`,
        password: 'TestPassword123!',
        name: 'Arslan Malik',
        role: 'MANAGING_DIRECTOR',
        roles: ['MANAGING_DIRECTOR', 'md', 'captain', 'hunter', 'employee'],
      });
      expect(loginResult.ok).toBeTruthy();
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
    await expect(page).toHaveURL(/\/white-caves-hq\/emp-01\/workspace/);
  });
});
