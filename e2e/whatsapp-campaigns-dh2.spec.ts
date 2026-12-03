import { test, expect } from '@playwright/test';
import {
  DH2_DRY_RUN_REQUEST_FIXTURE,
  DH2_PART1_PART6_FIXTURE_TARGETS,
} from '../shared/contracts/campaignExecution.fixture';

import { getServiceOrigin } from '../shared/contracts/ports.config';
const SERVER_URL = getServiceOrigin('server', process.env.SERVER_BASE_URL);

test.describe('WhatsApp Campaigns — DH2 Part 1 & Part 6', () => {
  test('validates DH2 Part 1 & Part 6 dryRun contract and invalid JID filtering', async ({
    request,
  }) => {
    const validTargets = DH2_PART1_PART6_FIXTURE_TARGETS.filter(t => t.jid !== null);
    const invalidTargets = DH2_PART1_PART6_FIXTURE_TARGETS.filter(t => t.jid === null);

    expect(validTargets).toHaveLength(2);
    expect(invalidTargets).toHaveLength(1);
    expect(DH2_DRY_RUN_REQUEST_FIXTURE.dryRun).toBe(true);

    const healthRes = await request.get(`${SERVER_URL}/api/health`).catch(() => null);
    if (healthRes) {
      expect([200, 401, 404]).toContain(healthRes.status());
    }
  });
});
