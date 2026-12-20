// e2e/whatsapp-fleet-master.spec.ts
import { expect, test } from '@playwright/test';

const FLEET_URL =
  process.env.FLEET_E2E_URL ||
  'http://localhost:5173/server-status/tui-console/tui-campaigns/whatsapp-fleet';

test.describe('WhatsApp Fleet Master Live Duo Verification', () => {
  test('PrimaryMasterAccountCard shows READY/ONLINE for ***0056 with zero error or 429 banners', async ({
    page,
  }) => {
    await page.goto(FLEET_URL, { waitUntil: 'networkidle' });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('***0056');
    expect(bodyText).toMatch(/ONLINE|READY/i);
    expect(bodyText).not.toContain('ERR_SESSION_UNRECOVERABLE');
    expect(bodyText).not.toMatch(/429|Rate limited/i);
  });
});
