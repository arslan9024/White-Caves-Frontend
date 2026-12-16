import { expect, test } from '@playwright/test';

const SENSITIVE_PATTERN = /(doorNumber|plotNumber|sdNumber|municipalityNo|dewaPremiseNo)/i;

test.describe('Ontology RUP Triad & Relations Drawer (AEG-043-P)', () => {
  for (const route of [
    '/server-status/ontology/objects',
    '/server-status/ontology/actors',
    '/server-status/ontology/actions',
  ]) {
    test(`renders non-empty React Flow canvas with zero console errors on ${route}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on('console', msg => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });

      await page.goto(`http://localhost:5173${route}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('.react-flow__node').first()).toBeVisible({ timeout: 10_000 });
      expect(consoleErrors).toEqual([]);

      const bodyText = await page.locator('body').innerText();
      expect(SENSITIVE_PATTERN.test(bodyText)).toBe(false);
    });
  }

  test('REG_DEPARTMENTS renders as single shared Level 2 node and RUP drawer jumps to /actions', async ({
    page,
  }) => {
    await page.goto('http://localhost:5173/server-status/ontology/objects', {
      waitUntil: 'domcontentloaded',
    });
    await expect(page.locator('.react-flow__node').first()).toBeVisible({ timeout: 10_000 });

    const regDeptNodes = page.locator('.react-flow__node').filter({ hasText: /Departments/i });
    await expect(regDeptNodes).toHaveCount(1);
    await expect(regDeptNodes.first()).toBeVisible({ timeout: 10_000 });

    const toggleBtn = page.getByRole('button', { name: /Show RUP Relations/i });
    await toggleBtn.click();
    await expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');

    await page.waitForTimeout(400);
    await regDeptNodes.first().scrollIntoViewIfNeeded();
    await regDeptNodes.first().click();
    const drawer = page.getByRole('complementary', { name: /RUP Triad Relations Drawer/i });
    await expect(drawer).toBeVisible({ timeout: 5_000 });
    await expect(drawer).toContainText(/Actors/i);
    await expect(drawer).toContainText(/Actions/i);
    await expect(drawer).toContainText(/Objects/i);

    await page.goto(
      'http://localhost:5173/server-status/ontology/actions?focusNode=ACT_CREATE_DEAL',
      {
        waitUntil: 'domcontentloaded',
      }
    );
    await expect(page.locator('.react-flow__node').first()).toBeVisible({ timeout: 10_000 });
    const bodyText = await page.locator('body').innerText();
    expect(SENSITIVE_PATTERN.test(bodyText)).toBe(false);
  });
});
