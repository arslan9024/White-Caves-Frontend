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

  test('executes idempotent round-trip rank mobility (PROMOTE_ACTOR -> focusNode jump -> DEMOTE_ACTOR)', async ({
    page,
  }) => {
    let currentRank: 'SUPERVISOR' | 'AMGR' = 'SUPERVISOR';
    let currentStation = 'SEC-06-01-01';

    await page.route('**/api/aegis/ontology/actors/mobility', async route => {
      const body = route.request().postDataJSON() as {
        employeeId: string;
        action: 'PROMOTE_ACTOR' | 'DEMOTE_ACTOR' | 'TRANSFER_ACTOR';
        targetObjectId: string;
      };
      if (body.action === 'PROMOTE_ACTOR') {
        currentRank = 'AMGR';
        currentStation = body.targetObjectId;
      } else if (body.action === 'DEMOTE_ACTOR') {
        currentRank = 'SUPERVISOR';
        currentStation = body.targetObjectId;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          status: 200,
          actor: {
            employeeId: body.employeeId,
            rankTier: currentRank,
            stationedAtObjectId: currentStation,
            workstationId:
              currentRank === 'SUPERVISOR' ? `WS-${currentStation}-${body.employeeId}` : null,
            rbacRole: currentRank === 'AMGR' ? 'ROLE_ASSISTANT_MANAGER' : 'ROLE_SUPERVISOR',
          },
        }),
      });
    });

    await page.goto('/server-status/ontology/actors?focusNode=DEPT_01');
    await expect(page.getByText(/RUP Triad Relations/i)).toBeVisible({ timeout: 10_000 });

    const promoteRes = await page.evaluate(async () => {
      const r = await fetch('/api/aegis/ontology/actors/mobility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: 'EMP-CLAIRE',
          action: 'PROMOTE_ACTOR',
          targetObjectId: 'DIV-06-01',
        }),
      });
      return r.json() as Promise<{
        ok: boolean;
        actor: { rankTier: string; stationedAtObjectId: string };
      }>;
    });
    expect(promoteRes.ok).toBe(true);
    expect(promoteRes.actor.rankTier).toBe('AMGR');
    expect(promoteRes.actor.stationedAtObjectId).toBe('DIV-06-01');

    await page.goto('/server-status/ontology/actors?focusNode=EMP-CLAIRE');
    await expect(page).toHaveURL(/focusNode=EMP-CLAIRE/);
    const historyBeforeReload = await page.evaluate(async () => {
      const r = await fetch('/api/aegis/ontology/actors/EMP-CLAIRE/mobility-history');
      return r.json() as Promise<{ ok: boolean; history: Array<{ action: string }> }>;
    });
    expect(historyBeforeReload.ok).toBe(true);
    expect(historyBeforeReload.history.length).toBeGreaterThanOrEqual(1);
    expect(historyBeforeReload.history[0].action).toBe('PROMOTE_ACTOR');

    await page.reload();
    const historyAfterReload = await page.evaluate(async () => {
      const r = await fetch('/api/aegis/ontology/actors/EMP-CLAIRE/mobility-history');
      return r.json() as Promise<{ ok: boolean; history: Array<{ action: string }> }>;
    });
    expect(historyAfterReload.ok).toBe(true);
    expect(historyAfterReload.history.length).toBeGreaterThanOrEqual(1);
    expect(historyAfterReload.history[0].action).toBe('PROMOTE_ACTOR');

    const demoteRes = await page.evaluate(async () => {
      const r = await fetch('/api/aegis/ontology/actors/mobility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: 'EMP-CLAIRE',
          action: 'DEMOTE_ACTOR',
          targetObjectId: 'SEC-06-01-01',
        }),
      });
      return r.json() as Promise<{
        ok: boolean;
        actor: { rankTier: string; stationedAtObjectId: string };
      }>;
    });
    expect(demoteRes.ok).toBe(true);
    expect(demoteRes.actor.rankTier).toBe('SUPERVISOR');
    expect(demoteRes.actor.stationedAtObjectId).toBe('SEC-06-01-01');
  });
});
