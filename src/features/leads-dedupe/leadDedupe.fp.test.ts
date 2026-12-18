/**
 * leadDedupe.fp.test.ts — Pure FP unit tests for Lead Deduplication & Quarantine Review.
 */

import { describe, expect, it } from 'vitest';
import {
  computeSurvivorPreview,
  getQuarantineReasonMeta,
  maskPhoneDisplay,
  parseDedupeQueueResponse,
  parseMergeClusterResult,
  parseResolveQuarantineResult,
  sortCollisionClusters,
} from './leadDedupe.fp';
import type { DedupeCollisionClusterDto } from './leadDedupe.types';

const sampleClusterA: DedupeCollisionClusterDto = {
  canonicalPhoneMasked: '***0056',
  suggestedSurvivorId: '507f1f77bcf86cd799439011',
  duplicateIds: ['507f1f77bcf86cd799439012'],
  members: [
    {
      id: '507f1f77bcf86cd799439011',
      name: 'Arslan Malik',
      maskedPhone: '***0056',
      status: 'QUALIFIED',
      source: 'WHATSAPP',
      score: 88,
      roles: ['LANDLORD'],
      tags: ['duplicate_phone_collision'],
      isPastClient: true,
      dealHistoryCount: 4,
      createdAtIso: '2026-01-01T00:00:00.000Z',
    },
    {
      id: '507f1f77bcf86cd799439012',
      name: 'Arslan M.',
      maskedPhone: '***0056',
      status: 'NEW',
      source: 'BAYUT',
      score: 92,
      roles: ['BUYER', 'TENANT'],
      tags: ['duplicate_phone_collision'],
      isPastClient: false,
      dealHistoryCount: 2,
      createdAtIso: '2026-02-01T00:00:00.000Z',
    },
  ],
};

describe('leadDedupe.fp', () => {
  it('masks raw phone numbers to ***XXXX and preserves already-masked strings', () => {
    expect(maskPhoneDisplay('+971505760056')).toBe('***0056');
    expect(maskPhoneDisplay('***6136')).toBe('***6136');
    expect(maskPhoneDisplay('12')).toBe('***----');
    expect(maskPhoneDisplay(null)).toBe('***----');
  });

  it('computes survivor preview with canonical role ordering and summed deal history', () => {
    const preview = computeSurvivorPreview(sampleClusterA);
    expect(preview.survivorId).toBe('507f1f77bcf86cd799439011');
    expect(preview.survivorName).toBe('Arslan Malik');
    expect(preview.mergedRoles).toEqual(['LANDLORD', 'TENANT', 'BUYER']);
    expect(preview.totalDealHistory).toBe(6);
    expect(preview.highestScore).toBe(92);
    expect(preview.isPastClient).toBe(true);
    expect(preview.candidateCount).toBe(2);
  });

  it('sorts clusters by total deal history descending', () => {
    const lowerDealsCluster: DedupeCollisionClusterDto = {
      ...sampleClusterA,
      canonicalPhoneMasked: '***1111',
      suggestedSurvivorId: '507f1f77bcf86cd799439099',
      members: sampleClusterA.members.map(m => ({ ...m, dealHistoryCount: 0 })),
    };
    const sorted = sortCollisionClusters([lowerDealsCluster, sampleClusterA]);
    expect(sorted[0]?.canonicalPhoneMasked).toBe('***0056');
  });

  it('returns recoverability metadata for quarantine classifications', () => {
    expect(getQuarantineReasonMeta('RECOVERABLE_UAE').recoverable).toBe(true);
    expect(getQuarantineReasonMeta('LANDLINE').recoverable).toBe(false);
    expect(getQuarantineReasonMeta('SHORT_CODE').label).toBe('Short Code');
  });

  it('fails closed on invalid API envelopes and parses valid DTOs', () => {
    expect(() => parseDedupeQueueResponse({ success: false })).toThrow();
    expect(() => parseMergeClusterResult({ success: true, data: {} })).toThrow();
    expect(() => parseResolveQuarantineResult({ success: true, data: {} })).toThrow();

    const parsed = parseDedupeQueueResponse({
      success: true,
      data: {
        duplicateCollisionTotal: 2383,
        phoneQuarantinedTotal: 1188,
        clusters: [sampleClusterA],
        quarantineItems: [
          {
            lead: sampleClusterA.members[0],
            classification: 'RECOVERABLE_UAE',
            suggestedE164Masked: '+971505760056',
            salvageReason: 'Missing country code prefix',
          },
        ],
      },
    });
    expect(parsed.duplicateCollisionTotal).toBe(2383);
    expect(parsed.phoneQuarantinedTotal).toBe(1188);
    expect(parsed.quarantineItems[0]?.suggestedE164Masked).toBe('***0056');
  });
});
