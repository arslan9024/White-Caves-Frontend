import { describe, expect, it } from 'vitest';
import { extractFeatureBridgeTickets, validateFeatureBridgeForm } from './featureBridge.fp';

describe('featureBridge.fp (Frontend AEG-112)', () => {
  it('extracts tickets safely from API responses', () => {
    expect(extractFeatureBridgeTickets(null)).toEqual([]);
    const list = extractFeatureBridgeTickets({
      success: true,
      data: {
        tickets: [
          {
            id: 'BRIDGE-DEPT-02-20261220',
            submittedByZoeId: 'zoe-coo-01',
            departmentCode: 'DEPT-02',
            bottleneckSummary: 'WhatsApp fleet pairing needs one-click trigger',
            revenueImpactAed: 45000,
            targetAegisDirectorId: 'aegis-dir-07',
            status: 'QUEUED',
            createdAt: '2026-12-20T11:00:00.000Z',
          },
        ],
      },
    });
    expect(list).toHaveLength(1);
    expect(list[0].targetAegisDirectorId).toBe('aegis-dir-07');
  });

  it('validates form inputs strictly', () => {
    const bad = validateFeatureBridgeForm('zoe-01', 'DEPT-01', 'short', '100');
    expect(bad.ok).toBe(false);

    const good = validateFeatureBridgeForm(
      'zoe-coo-01',
      'dept-03',
      'Ejari renewal reminder automation bottleneck',
      '12000'
    );
    expect(good.ok).toBe(true);
    if (good.ok) {
      expect(good.payload.departmentCode).toBe('DEPT-03');
      expect(good.payload.revenueImpactAed).toBe(12000);
    }
  });
});
