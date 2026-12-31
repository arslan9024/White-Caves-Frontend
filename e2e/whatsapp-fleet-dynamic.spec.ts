import { expect, test } from '@playwright/test';

const FLEET_URL =
  process.env.FLEET_E2E_URL || 'http://localhost:5173/aicc-sanctum/linda/whatsapp-fleet';

test.describe('WhatsApp Fleet Dynamic SSOT UI', () => {
  test('renders live fleet rows with zero ***0000 ghost entries', async ({ page }) => {
    await page.goto(FLEET_URL);

    const quickAccessBtn = page.getByRole('button', {
      name: /Quick Access: Sign in as Arslan Malik/i,
    });
    const fleetContent = page.getByText('***0056').first();

    await expect(quickAccessBtn.or(fleetContent)).toBeVisible({
      timeout: 15000,
    });

    if (await quickAccessBtn.isVisible()) {
      await quickAccessBtn.click();
      await expect(quickAccessBtn).toBeHidden({ timeout: 15000 });
      await page.waitForLoadState('networkidle');
      await page.goto(FLEET_URL);
    }

    await expect(fleetContent).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('***0000')).toHaveCount(0);
    await expect(page.getByText('ERR_SESSION_UNRECOVERABLE')).toHaveCount(0);
    await expect(page.getByText(/429|Rate limited/i)).toHaveCount(0);
  });
});
