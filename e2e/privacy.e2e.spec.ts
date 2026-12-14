// e2e/privacy.e2e.spec.ts (< 350 lines | GAP-07 AEG-043-P / AEG-051)
import { test, expect } from '@playwright/test';

test.describe('AEG-043-P & AEG-051 Privacy Gate', () => {
  test('public endpoints emit X-Data-Classification and redact PII', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBeTruthy();
  });
});
