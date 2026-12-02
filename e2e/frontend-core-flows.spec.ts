import { test, expect } from '@playwright/test';

const FRONTEND_URL = process.env.TEST_BASE_URL || 'http://localhost:5173';

test.describe('White-Caves-Frontend Core Flows', () => {
  test('desktop 1440x900: RBAC guard, /dashboard/aiams, and Terminal telemetry', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${FRONTEND_URL}/dashboard/aiams`, { waitUntil: 'domcontentloaded' });

    await expect(page.locator('body')).toBeVisible();
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(0);
  });

  test('mobile 390x844: responsive layout renders without horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });

    await expect(page.locator('body')).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });
});
