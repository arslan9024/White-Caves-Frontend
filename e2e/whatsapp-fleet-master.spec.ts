// e2e/whatsapp-fleet-master.spec.ts
import { expect, test } from '@playwright/test';

const FLEET_URL =
  process.env.FLEET_E2E_URL || 'http://localhost:5173/aicc-sanctum/linda/whatsapp-fleet';

test.describe('WhatsApp Fleet Master Live Duo Verification', () => {
  test('Unified WhatsAppFleetPage shows READY/ONLINE for ***0056 with zero error or 429 banners', async ({
    page,
  }) => {
    await page.goto(FLEET_URL);

    // Wait for either the protected route content, sidebar nav, or the login screen to finish mounting
    const quickAccessBtn = page.getByRole('button', {
      name: /Quick Access: Sign in as Arslan Malik/i,
    });
    const fleetContent = page.getByText(/(\*\*\*0056|\+971505760056)/).first();
    const sidebarFleetBtn = page.getByRole('button', { name: 'WhatsApp Fleet' });

    await expect(quickAccessBtn.or(fleetContent).or(sidebarFleetBtn)).toBeVisible({
      timeout: 15000,
    });

    if (await quickAccessBtn.isVisible()) {
      await quickAccessBtn.click();
      // Wait for the login form to unmount so auth state/storage is committed before navigating
      await expect(quickAccessBtn).toBeHidden({ timeout: 15000 });
      await page.waitForLoadState('networkidle');
      await page.goto(FLEET_URL);
    } else if (!(await fleetContent.isVisible()) && (await sidebarFleetBtn.isVisible())) {
      await sidebarFleetBtn.click();
    }

    await expect(fleetContent).toBeVisible({ timeout: 15000 });
    await expect(
      page
        .getByText(/\b(ONLINE|READY)\b/i)
        .locator('visible=true')
        .first()
    ).toBeVisible();
    await expect(page.getByText('ERR_SESSION_UNRECOVERABLE')).toHaveCount(0);
    await expect(page.getByText(/429|Rate limited/i)).toHaveCount(0);
  });
});
