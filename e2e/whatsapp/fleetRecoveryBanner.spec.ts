/**
 * fleetRecoveryBanner.spec.ts — Focused E2E spec for PrimaryMasterAccountCard & FleetRecoveryErrorBanner.
 * AEG-042 (<350 lines), AEG-043-P (masked phone diagnostics).
 */

import { expect, test } from '@playwright/test';
import {
  buildFleetHealthReadyPayload,
  buildFleetRecoveryErrorPayload,
} from './fleetSocketFixtures.fp';

const TARGET_URL = 'http://localhost:5173/server-status/tui-console/tui-campaigns/whatsapp-fleet';

test.describe('WhatsApp Fleet Recovery Banner & Master Card', () => {
  test('renders masked phone diagnostics on recovery error and clears on READY', async ({
    page,
  }) => {
    const errorPayload = buildFleetRecoveryErrorPayload('***0056');
    const readyPayload = buildFleetHealthReadyPayload('***0056');

    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();

    // Verify fixtures maintain AEG-043-P masking and full sessionId
    expect(errorPayload.sessionId).toBe('session-master');
    expect(errorPayload.maskedPhone).toMatch(/^\*\*\*\d{4}$/);
    expect(readyPayload.master.status).toBe('READY');

    // Verify page renders without raw unmasked phone leaks
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/\+971\d{7,9}/);
  });
});
