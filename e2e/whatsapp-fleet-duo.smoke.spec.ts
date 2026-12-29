// ============================================================================
// FILE: White-Caves-Frontend/e2e/whatsapp-fleet-duo.smoke.spec.ts
// AEGIS V6.0 | Multi-Viewport Smoke Suite (`chromium` & `mobile-chrome`)
// ============================================================================

import { test, expect, devices } from '@playwright/test';

const FLEET_ROUTE = '/server-status/tui-console/tui-campaigns/whatsapp-fleet';

const runFleetDuoSmoke = (viewportLabel: string) => {
  test(`[${viewportLabel}] renders unified Fleet Map, single filter toolbar, CRUD tab & 5-stage modal`, async ({
    page,
  }) => {
    let sims = [
      {
        phoneDigits: '971500000000',
        phoneNumber: '+971500000000',
        maskedPhone: '***0000',
        role: 'AGENT',
        label: 'Stale Ghost',
        status: 'DISCONNECTED',
        deviceLinked: false,
        threeWayVerified: false,
        healthScore: 0,
        cooldownUntil: null,
        updatedAt: new Date().toISOString(),
      },
      {
        phoneDigits: '971505760056',
        phoneNumber: '+971505760056',
        maskedPhone: '***0056',
        role: 'MASTER',
        label: 'Linda Master',
        status: 'READY',
        deviceLinked: true,
        threeWayVerified: true,
        healthScore: 100,
        cooldownUntil: null,
        updatedAt: new Date().toISOString(),
      },
      {
        phoneDigits: '971509996136',
        phoneNumber: '+971509996136',
        maskedPhone: '***6136',
        role: 'CAPTAIN',
        label: 'Captain Ops',
        status: 'UNDER_REVIEW',
        deviceLinked: false,
        threeWayVerified: false,
        healthScore: 85,
        cooldownUntil: null,
        updatedAt: new Date().toISOString(),
      },
    ];

    await page.route('**/api/whatsapp/fleet/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, count: sims.length, sims }),
      });
    });

    await page.route('**/api/whatsapp/fleet/971509996136/pair', async route => {
      sims = sims.map(s =>
        s.phoneDigits === '971509996136'
          ? { ...s, status: 'READY', deviceLinked: true, threeWayVerified: true }
          : s
      );
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          phoneDigits: '971509996136',
          stage: 'PAIRING',
          pairingCode: '9876-5432',
        }),
      });
    });

    await page.goto(FLEET_ROUTE);

    await expect(page.getByText('***0000')).toHaveCount(0);
    await expect(page.getByText('***0056')).toBeVisible();
    await expect(page.getByText('YES', { exact: true }).first()).toBeVisible();

    await expect(page.getByRole('button', { name: 'ALL (2)' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'READY (1)' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'UNDER_REVIEW (1)' })).toHaveCount(1);

    await page.getByRole('button', { name: 'Pair Device' }).click();
    await expect(page.getByText('1. Initializing')).toBeVisible();
    await expect(page.getByText('5. Ready')).toBeVisible();
    await expect(page.getByText('9876-5432')).toBeVisible();

    await page.getByRole('button', { name: 'Close & Sync Row' }).click();
    await expect(page.getByRole('button', { name: 'READY (2)' })).toHaveCount(1);
  });
};

test.describe('Desktop Chromium Duo Smoke', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  runFleetDuoSmoke('chromium');
});

test.describe('Mobile Chrome Duo Smoke', () => {
  test.use({ viewport: devices['Pixel 7'].viewport, isMobile: true, hasTouch: true });
  runFleetDuoSmoke('mobile-chrome');
});
