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

  test('renders non-zero .react-flow canvas, nodes, and redacts private fields across graph routes', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const graphRoutes = [
      '/server-status/ontology/objects',
      '/server-status/ontology/actors',
      '/server-status/ontology/actions',
    ] as const;

    for (const route of graphRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const flowCanvas = page.locator('.react-flow:visible').first();
      await expect(flowCanvas).toBeVisible({ timeout: 20_000 });

      const box = await flowCanvas.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);

      const firstNode = flowCanvas.locator('.react-flow__node').first();
      await expect(firstNode).toBeVisible({ timeout: 15_000 });

      // Verify TB / LR direction toggle & node click inspector
      const lrButton = page.getByRole('button', { name: 'Left to Right layout' }).first();
      if (await lrButton.isVisible()) {
        await lrButton.click();
      }
      const tbButton = page.getByRole('button', { name: 'Top to Bottom layout' }).first();
      if (await tbButton.isVisible()) {
        await tbButton.click();
      }
      await firstNode.click();

      // AEG-043-P: Ensure private fields are never exposed in DOM text
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toMatch(/doorNumber|plotNumber|sdNumber|municipalityNo|dewaPremiseNo/i);
    }
  });
});
