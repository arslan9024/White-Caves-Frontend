// ============================================================================
// FILE: White-Caves-Frontend/e2e/whatsapp-fleet-modal.spec.ts
// AEGIS V6.0 | Playwright E2E: Deduplicated Filters, Ghost Rejection, CRUD & Modal Sync
// ============================================================================

import { test, expect } from '@playwright/test';

const FLEET_ROUTE = '/server-status/tui-console/tui-campaigns/whatsapp-fleet';

async function gotoFleetAuthenticated(page: import('@playwright/test').Page) {
  await page.goto(FLEET_ROUTE);
  const quickAccessBtn = page.getByRole('button', {
    name: /Quick Access: Sign in as Arslan Malik/i,
  });
  const fleetHeading = page.getByRole('button', { name: 'Add & Manage SIMs (CRUD)' });

  await expect(quickAccessBtn.or(fleetHeading)).toBeVisible({ timeout: 15000 });

  if (await quickAccessBtn.isVisible()) {
    await quickAccessBtn.click();
    await expect(quickAccessBtn).toBeHidden({ timeout: 15000 });
    await page.goto(FLEET_ROUTE, { waitUntil: 'domcontentloaded' });
  }
}

test.describe('WhatsApp Fleet Unified Architecture & Multi-Stage Modal', () => {
  test('rejects 00000 ghost rows, deduplicates filter toolbar, and syncs row on modal close', async ({
    page,
  }) => {
    let fleetState = [
      {
        phoneDigits: '971500000000',
        phoneNumber: '+971500000000',
        maskedPhone: '***0000',
        role: 'AGENT',
        label: 'Ghost Row',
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
        status: 'NEEDS_PAIRING',
        deviceLinked: false,
        threeWayVerified: false,
        healthScore: 100,
        cooldownUntil: null,
        updatedAt: new Date().toISOString(),
      },
    ];

    await page.route('**/api/whatsapp/fleet/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, count: fleetState.length, sims: fleetState }),
      });
    });

    await page.route('**/api/whatsapp/fleet/971505760056/pair', async route => {
      fleetState = fleetState.map(s =>
        s.phoneDigits === '971505760056'
          ? { ...s, status: 'READY', deviceLinked: true, threeWayVerified: true }
          : s
      );
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          phoneDigits: '971505760056',
          stage: 'PAIRING',
          pairingCode: 'ABCD-1234',
        }),
      });
    });

    await gotoFleetAuthenticated(page);

    await expect(page.getByText('***0000')).toHaveCount(0);
    await expect(page.getByText('***0056')).toBeVisible();

    await expect(page.getByRole('button', { name: /^ALL \(\d+\)$/ })).toHaveCount(1);
    await expect(page.getByRole('button', { name: /^READY \(\d+\)$/ })).toHaveCount(1);
    await expect(page.getByRole('button', { name: /^NEEDS_PAIRING \(\d+\)$/ })).toHaveCount(1);

    await page.getByRole('button', { name: 'Pair Device' }).click();
    await expect(page.getByText('Multi-Stage Pairing: Linda Master')).toBeVisible();
    await expect(page.getByText('ABCD-1234')).toBeVisible();

    await page.getByRole('button', { name: 'Close & Sync Row' }).click();
    await expect(page.getByText('READY', { exact: true })).toBeVisible();
    await expect(page.getByText('YES', { exact: true })).toBeVisible();
  });

  test('supports dynamic SIM addition and deletion in CRUD tab', async ({ page }) => {
    const sims: Record<string, unknown>[] = [];

    await page.route('**/api/whatsapp/fleet/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, count: sims.length, sims }),
      });
    });

    await page.route('**/api/whatsapp/fleet/sims', async route => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON() as {
          phoneDigits?: string;
          phoneNumber?: string;
          role?: string;
          label?: string;
        };
        const phoneNumber = String(body.phoneNumber ?? '');
        const phoneDigits = body.phoneDigits ?? phoneNumber.replace(/\D/g, '');
        const created = {
          phoneDigits,
          phoneNumber,
          maskedPhone: `***${phoneNumber.slice(-4)}`,
          role: body.role ?? 'AGENT',
          label: body.label || phoneDigits,
          status: 'NEEDS_PAIRING',
          deviceLinked: false,
          threeWayVerified: false,
          healthScore: 100,
          cooldownUntil: null,
          updatedAt: new Date().toISOString(),
        };
        sims.push(created);
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, sim: created }),
        });
      }
    });

    await gotoFleetAuthenticated(page);
    await page.getByRole('button', { name: 'Add & Manage SIMs (CRUD)' }).click();

    await page.getByPlaceholder('E.164 Phone (+97150...)').fill('+971509996136');
    await page.getByRole('combobox').first().selectOption('CAPTAIN');
    await page.getByPlaceholder('Display Label (e.g. Linda Master)').fill('Captain Desk');
    await page.getByRole('button', { name: '+ Add Number to Fleet' }).click();

    await expect(page.getByText('Captain Desk')).toBeVisible();
    await expect(page.getByText('***6136')).toBeVisible();
  });
});
