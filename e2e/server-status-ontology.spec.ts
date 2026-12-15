import { test, expect } from '@playwright/test';

const ONTOLOGY_ROUTES = [
  '/server-status/ontology/overview',
  '/server-status/ontology/objects',
  '/server-status/ontology/actors',
  '/server-status/ontology/actions',
] as const;

test.describe('ServerStatusPage Ontology Shell E2E', () => {
  test('renders persistent shell, SRE Ontology Hub sidebar, and zero console/5xx errors across all 4 routes', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const consoleErrors: string[] = [];
    const serverErrors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('response', res => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    for (const route of ONTOLOGY_ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(new RegExp(`${route}$`));

      // Persistent shell: TopNavbar, GlobalBreadcrumbBar, ExecutiveVSCodeSidebar
      await expect(page.locator('header, nav').first()).toBeVisible();
      await expect(page.getByTestId('public-drawer-item-ontology')).toBeVisible();
    }

    expect(consoleErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
  });
});
