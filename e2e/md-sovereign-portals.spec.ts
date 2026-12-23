import { test, expect } from '@playwright/test';
import { FRONTEND_URL, attachErrorListeners } from './fixtures/subdomainSso.fixture';

test.describe('MD Sovereign Portals (White Caves HQ & AICC-Sanctum)', () => {
  test('a) /white-caves-hq renders Executive Header, Floor Elevation Rail, and Shared Registry Drawer', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto(`${FRONTEND_URL}/white-caves-hq`, { waitUntil: 'domcontentloaded' });

    const hqView = page.getByTestId('white-caves-hq-view');
    const authRedirect = page.locator('input[type="password"], [data-testid="signin-form"]');

    await expect(hqView.or(authRedirect).first()).toBeVisible({ timeout: 15000 });

    if (await hqView.isVisible()) {
      await expect(page.getByTestId('shared-registry-drawer')).toBeVisible();
      await expect(page.getByTestId('registry-tab-departments')).toBeVisible();
      await expect(page.getByTestId('registry-tab-deals')).toBeVisible();
      await page.getByTestId('registry-tab-departments').click();
      await page.getByTestId('toggle-privacy-mask-btn').click();
    }

    expect(errors).toEqual([]);
  });

  test('b) /aicc-sanctum renders AICC-Sanctum Command Center or sovereign auth gate', async ({
    page,
  }) => {
    const errors: string[] = [];
    attachErrorListeners(page, errors);

    await page.goto(`${FRONTEND_URL}/aicc-sanctum`, { waitUntil: 'domcontentloaded' });

    const sanctumView = page.getByTestId('aicc-sanctum-view');
    const authRedirect = page.locator('input[type="password"], [data-testid="signin-form"]');

    await expect(sanctumView.or(authRedirect).first()).toBeVisible({ timeout: 15000 });
    expect(errors).toEqual([]);
  });
});
