// ============================================================================
// FILE: White-Caves-Frontend/e2e/whatsapp-fleet-crud-sync.spec.ts
// AEGIS V6.0 | Playwright E2E: Fleet CRUD-to-Pairing & Teardown Sync (<350L)
// ============================================================================

import { test, expect, type Page } from '@playwright/test';

const FLEET_ROUTE = '/server-status/tui-console/tui-campaigns/whatsapp-fleet';

interface MockSimRecord {
  phoneDigits: string;
  phoneNumber: string;
  maskedPhone: string;
  role: string;
  label: string;
  status: string;
  deviceLinked: boolean;
  threeWayVerified: boolean;
  healthScore: number;
  cooldownUntil: string | null;
  updatedAt: string;
}

async function gotoFleetAuthenticated(page: Page) {
  await page.goto(FLEET_ROUTE);
  const quickAccessBtn = page.getByRole('button', {
    name: /Quick Access: Sign in as Arslan Malik/i,
  });
  const crudTabBtn = page.getByRole('button', { name: 'Add & Manage SIMs (CRUD)' });
  const sidebarFleetBtn = page.getByRole('button', { name: 'WhatsApp Fleet' });

  await expect(quickAccessBtn.or(crudTabBtn).or(sidebarFleetBtn)).toBeVisible({ timeout: 15000 });

  if (await quickAccessBtn.isVisible()) {
    await quickAccessBtn.click();
    await expect(quickAccessBtn).toBeHidden({ timeout: 15000 });
    await page.goto(FLEET_ROUTE, { waitUntil: 'domcontentloaded' });
  } else if (!(await crudTabBtn.isVisible()) && (await sidebarFleetBtn.isVisible())) {
    await sidebarFleetBtn.click();
  }

  await expect(crudTabBtn).toBeVisible({ timeout: 15000 });
}

test.describe('WhatsApp Fleet CRUD-to-Pairing & Teardown Sync', () => {
  test('creates SIM, syncs Fleet Management, pairs modal, and deletes cleanly', async ({
    page,
  }) => {
    let fleetState: MockSimRecord[] = [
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
    ];

    await page.route('**/api/whatsapp/fleet/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, count: fleetState.length, sims: fleetState }),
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
        const phone = body.phoneNumber ?? '+971509998877';
        const phoneDigits = body.phoneDigits ?? phone.replace(/\D/g, '');
        const created: MockSimRecord = {
          phoneDigits,
          phoneNumber: phone,
          maskedPhone: `***${phone.slice(-4)}`,
          role: body.role ?? 'AGENT',
          label: body.label || 'E2E Probe SIM',
          status: 'NEEDS_PAIRING',
          deviceLinked: false,
          threeWayVerified: false,
          healthScore: 100,
          cooldownUntil: null,
          updatedAt: new Date().toISOString(),
        };
        fleetState = [...fleetState, created];
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, sim: created }),
        });
        return;
      }
      await route.continue();
    });

    await page.route('**/api/whatsapp/fleet/*/pair', async route => {
      const url = route.request().url();
      const phoneDigits = url.split('/fleet/')[1]?.split('/pair')[0] ?? '971509998877';
      fleetState = fleetState.map(s =>
        s.phoneDigits === phoneDigits
          ? { ...s, status: 'PAIRING', deviceLinked: false, threeWayVerified: false }
          : s
      );
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          phoneDigits,
          stage: 'PAIRING',
          pairingCode: 'E2E9-8877',
        }),
      });
    });

    await page.route('**/api/whatsapp/fleet/sims/*', async route => {
      if (route.request().method() === 'DELETE') {
        const phoneDigits = route.request().url().split('/sims/')[1]?.split('?')[0] ?? '';
        fleetState = fleetState.filter(s => s.phoneDigits !== phoneDigits);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true, removed: true, phoneDigits }),
        });
        return;
      }
      await route.continue();
    });

    // 1. Authenticate and navigate to WhatsApp Fleet
    await gotoFleetAuthenticated(page);

    // 2. Switch to 'Add & Manage SIMs (CRUD)' and create test SIM
    await page.getByRole('button', { name: 'Add & Manage SIMs (CRUD)' }).click();
    await page.getByPlaceholder('E.164 Phone (+97150...)').fill('+971509998877');
    await page.getByPlaceholder('Display Label (e.g. Linda Master)').fill('E2E Probe SIM');

    const postPromise = page.waitForResponse(
      res => res.url().includes('/api/whatsapp/fleet/sims') && res.request().method() === 'POST'
    );
    await page.getByRole('button', { name: '+ Add Number to Fleet' }).click();
    const postRes = await postPromise;
    expect([200, 201]).toContain(postRes.status());

    // 3. Switch to 'Fleet Management' tab and assert immediate render without reload
    await page.getByRole('button', { name: 'Fleet Management' }).click();
    await expect(page.getByText('E2E Probe SIM')).toBeVisible();
    await expect(page.getByText('***8877')).toBeVisible();
    await expect(page.getByText('***0000')).toHaveCount(0);

    // 4. Open pairing modal, assert pairing code/stage, and close cleanly
    await page.getByRole('button', { name: /Pair/i }).first().click();
    await expect(page.getByText(/Multi-Stage Pairing:/i)).toBeVisible();
    await expect(page.getByText('E2E9-8877')).toBeVisible();
    await page.getByRole('button', { name: 'Close & Sync Row' }).click();

    // 5. Return to CRUD tab, delete the probe SIM, and verify removal
    await page.getByRole('button', { name: 'Add & Manage SIMs (CRUD)' }).click();
    const deleteBtn = page.getByRole('button', { name: /Delete|Remove/i }).first();
    if (await deleteBtn.isVisible()) {
      const delPromise = page.waitForResponse(
        res =>
          res.url().includes('/api/whatsapp/fleet/sims/') && res.request().method() === 'DELETE'
      );
      await deleteBtn.click();
      const delRes = await delPromise;
      expect(delRes.status()).toBe(200);
    }

    await page.getByRole('button', { name: 'Fleet Management' }).click();
    await expect(page.getByText('***8877')).toHaveCount(0);
  });
});
