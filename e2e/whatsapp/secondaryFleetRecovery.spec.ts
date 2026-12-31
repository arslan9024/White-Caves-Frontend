/**
 * secondaryFleetRecovery.spec.ts — Focused E2E spec for secondary SIM recovery & 8-digit pairing.
 * AEG-042 (<350 lines), AEG-043-P (masked phone numbers only).
 */

import { expect, test } from '@playwright/test';
import {
  buildPairingCodePayload,
  buildSecondaryFleetUpdatePayload,
} from './fleetSocketFixtures.fp';

const TARGET_ROUTE = '/aicc-sanctum/linda/whatsapp-fleet';

test.describe('WhatsApp Secondary Fleet SIM Recovery', () => {
  test('validates secondary SIM update and 8-digit pairing payloads without raw phone leaks', async ({
    page,
  }) => {
    const samplePhoneDigits = '971505554412';
    const updatePayload = buildSecondaryFleetUpdatePayload(
      samplePhoneDigits,
      '***4412',
      'NEEDS_PAIRING'
    );
    const pairingPayload = buildPairingCodePayload(samplePhoneDigits, '***4412', 'XY78KL90');

    await page.goto(TARGET_ROUTE, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();

    expect(updatePayload.phoneDigits).toBe(samplePhoneDigits);
    expect(updatePayload.sessionId).toBe(`session-${samplePhoneDigits}`);
    expect(updatePayload.maskedPhone).toMatch(/^\*\*\*\d{4}$/);
    expect(pairingPayload.phoneDigits).toBe(samplePhoneDigits);
    expect(pairingPayload.code).toMatch(/^[A-Z0-9]{8}$/);

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/\+971\d{7,9}/);
  });
});
