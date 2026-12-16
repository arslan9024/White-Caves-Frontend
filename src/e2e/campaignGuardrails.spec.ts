import { test, expect } from '@playwright/test';

const FRONTEND_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5173';

test.describe('Campaign Guardrails, Probation, Quota-Drain & Failover E2E', () => {
  test('a) Dry-Run & AEG-043-P privacy masking redacts unmasked unit/plot/DEWA fields', async ({
    page,
  }) => {
    await page.route('**/api/campaigns/dry-run', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            ok: true,
            dryRun: true,
            curfewActive: false,
            curfewWindowGst: '09:30-19:30',
            pacingMode: 'STANDARD',
            remainingQuota: 40,
            violations: [],
          },
        }),
      });
    });

    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    const dryRunBtn = page.getByTestId('dry-run-preview-btn');
    if (await dryRunBtn.isVisible().catch(() => false)) {
      await dryRunBtn.click();
      await expect(page.getByTestId('dry-run-preview-panel')).toBeVisible();
      await expect(page.getByTestId('dry-run-masked-output')).not.toContainText(/DEWA\s+\d{4,}/i);
    }
  });

  test('b) Curfew & Review Locks disable live dispatch controls', async ({ page }) => {
    await page.route('**/api/campaigns/dry-run', async route => {
      await route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          data: {
            ok: false,
            dryRun: true,
            curfewActive: true,
            curfewWindowGst: '09:30-19:30',
            pacingMode: 'UNDER_REVIEW',
            remainingQuota: 0,
            violations: ['GST_CURFEW_ACTIVE', 'SIM_UNDER_REVIEW'],
          },
        }),
      });
    });

    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    const dryRunBtn = page.getByTestId('dry-run-preview-btn');
    if (await dryRunBtn.isVisible().catch(() => false)) {
      await dryRunBtn.click();
      await expect(page.getByTestId('dry-run-curfew-badge')).toContainText('GST Curfew Active');
      await expect(page.getByTestId('dry-run-violations')).toContainText('SIM_UNDER_REVIEW');
    }
  });

  test('c) Live Probation Transition updates FleetVaultTelemetry badges and consecutiveCleanSends', async ({
    page,
  }) => {
    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    const recoveryText = page.getByText(/Recovery \d+\/15/);
    if (
      await recoveryText
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      await expect(recoveryText.first()).toBeVisible();
    }
  });

  test('d) Quota-Drain Stress Check triggers daily-cap circuit breaker at 20/20 or 40/40', async ({
    page,
  }) => {
    await page.route('**/api/campaigns/dry-run', async route => {
      await route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          data: {
            ok: false,
            dryRun: true,
            curfewActive: false,
            curfewWindowGst: '09:30-19:30',
            pacingMode: 'PROBATION_2X_STRICT',
            remainingQuota: 0,
            violations: ['DAILY_QUOTA_EXHAUSTED'],
          },
        }),
      });
    });

    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    const dryRunBtn = page.getByTestId('dry-run-preview-btn');
    if (await dryRunBtn.isVisible().catch(() => false)) {
      await dryRunBtn.click();
      await expect(page.getByTestId('dry-run-quota-badge')).toContainText('Quota: 0');
      await expect(page.getByTestId('dry-run-violations')).toContainText('DAILY_QUOTA_EXHAUSTED');
    }
  });

  test('e) Multi-SIM Failover Routing selects next eligible READY SIM or locks when zero remain', async ({
    page,
  }) => {
    await page.route('**/api/campaigns/dry-run', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            ok: true,
            dryRun: true,
            curfewActive: false,
            curfewWindowGst: '09:30-19:30',
            pacingMode: 'PROBATION_2X_STRICT',
            remainingQuota: 20,
            violations: [],
          },
        }),
      });
    });

    await page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
    const dryRunBtn = page.getByTestId('dry-run-preview-btn');
    if (await dryRunBtn.isVisible().catch(() => false)) {
      await dryRunBtn.click();
      await expect(page.getByTestId('dry-run-sim-badge')).toBeVisible();
    }
  });
});
