import { expect, test } from '@playwright/test';

const FLEET_URL =
  process.env.FLEET_E2E_URL ||
  'http://localhost:5173/server-status/tui-console/tui-campaigns/whatsapp-fleet';

test.describe('WhatsApp Fleet Search & Filter UI Smoke', () => {
  test('filters by masked digits, status, role, and resets empty state', async ({ page }) => {
    await page.goto(FLEET_URL, { waitUntil: 'networkidle' });

    const filterBar = page.getByTestId('whatsapp-fleet-filter-bar');
    await expect(filterBar).toBeVisible();

    const searchInput = page.getByTestId('fleet-search-input');
    const filterCount = page.getByTestId('fleet-filter-count');
    const statusFilter = page.getByTestId('fleet-status-filter');
    const roleFilter = page.getByTestId('fleet-role-filter');

    const initialCountText = await filterCount.innerText();
    expect(initialCountText).toMatch(/\d+/);

    // Search by masked digits
    await searchInput.fill('***9886');
    await expect(filterCount).not.toHaveText(initialCountText);

    // Reset search
    await searchInput.fill('');
    await expect(filterCount).toHaveText(initialCountText);

    // Filter by READY and UNDER_REVIEW
    await statusFilter.selectOption('READY');
    await expect(filterCount).not.toHaveText(initialCountText);

    await statusFilter.selectOption('UNDER_REVIEW');
    await expect(filterCount).not.toHaveText(initialCountText);

    // Filter by role
    await statusFilter.selectOption('ALL');
    await roleFilter.selectOption('AGENT_HUNTER');

    // Empty state & reset
    await searchInput.fill('***0000_NO_MATCH');
    await expect(page.getByTestId('fleet-empty-filter-state')).toBeVisible();

    await page.getByTestId('fleet-filter-reset').click();
    await expect(page.getByTestId('fleet-empty-filter-state')).toBeHidden();
    await expect(filterCount).toHaveText(initialCountText);
  });
});
