/**
 * LeadDedupeReviewPanel.test.tsx — Component & workflow tests for Lead Dedupe & Quarantine UI.
 */

import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LeadDedupeReviewPanel } from './LeadDedupeReviewPanel';
import { leadDedupeApiService } from './leadDedupeApi.service';

const mockSuccess = vi.fn();
const mockError = vi.fn();

vi.mock('../../components/Toast', () => ({
  useToast: () => ({
    success: mockSuccess,
    error: mockError,
    info: vi.fn(),
    warning: vi.fn(),
  }),
}));

vi.mock('./leadDedupeApi.service', () => ({
  leadDedupeApiService: {
    fetchDedupeQueue: vi.fn(),
    mergeCluster: vi.fn(),
    resolveQuarantine: vi.fn(),
  },
}));

describe('LeadDedupeReviewPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(leadDedupeApiService.fetchDedupeQueue).mockResolvedValue({
      duplicateCollisionTotal: 2383,
      phoneQuarantinedTotal: 1188,
      clusters: [
        {
          canonicalPhoneMasked: '***0056',
          suggestedSurvivorId: '507f1f77bcf86cd799439011',
          duplicateIds: ['507f1f77bcf86cd799439012'],
          members: [
            {
              id: '507f1f77bcf86cd799439011',
              name: 'Survivor Lead',
              maskedPhone: '***0056',
              status: 'QUALIFIED',
              source: 'WHATSAPP',
              score: 90,
              roles: ['LANDLORD'],
              tags: ['duplicate_phone_collision'],
              isPastClient: true,
              dealHistoryCount: 3,
              createdAtIso: '2026-01-01T00:00:00.000Z',
            },
            {
              id: '507f1f77bcf86cd799439012',
              name: 'Duplicate Lead',
              maskedPhone: '***0056',
              status: 'NEW',
              source: 'BAYUT',
              score: 50,
              roles: ['BUYER'],
              tags: ['duplicate_phone_collision'],
              isPastClient: false,
              dealHistoryCount: 1,
              createdAtIso: '2026-02-01T00:00:00.000Z',
            },
          ],
        },
      ],
      quarantineItems: [
        {
          lead: {
            id: '507f1f77bcf86cd799439022',
            name: 'Quarantined Lead',
            maskedPhone: '***9988',
            status: 'NEW',
            source: 'IMPORT',
            score: 40,
            roles: ['TENANT'],
            tags: ['phone_quarantined'],
            isPastClient: false,
            dealHistoryCount: 0,
            createdAtIso: '2026-03-01T00:00:00.000Z',
          },
          classification: 'RECOVERABLE_UAE',
          suggestedE164Masked: '***9988',
          salvageReason: 'Missing 971 prefix',
        },
      ],
    });
  });

  it('renders collision clusters, survivor preview, and triggers merge with toast', async () => {
    vi.mocked(leadDedupeApiService.mergeCluster).mockResolvedValue({
      survivorId: '507f1f77bcf86cd799439011',
      mergedDuplicateIds: ['507f1f77bcf86cd799439012'],
      canonicalPhoneMasked: '***0056',
      preservedRoles: ['LANDLORD', 'BUYER'],
      repointedRelations: 4,
    });

    render(<LeadDedupeReviewPanel />);

    expect(await screen.findByText('2,383')).toBeTruthy();
    expect(screen.getByText('1,188')).toBeTruthy();
    expect(screen.getAllByText('Survivor Lead').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Merge Cluster/i }));

    await waitFor(() => {
      expect(leadDedupeApiService.mergeCluster).toHaveBeenCalledWith({
        survivorId: '507f1f77bcf86cd799439011',
        duplicateIds: ['507f1f77bcf86cd799439012'],
      });
      expect(mockSuccess).toHaveBeenCalled();
    });
  });

  it('switches to quarantine tab and resolves a recoverable lead', async () => {
    vi.mocked(leadDedupeApiService.resolveQuarantine).mockResolvedValue({
      leadId: '507f1f77bcf86cd799439022',
      action: 'RECOVER',
      classification: 'RECOVERABLE_UAE',
      resolvedPhoneMasked: '***9988',
    });

    render(<LeadDedupeReviewPanel />);
    await screen.findByText('2,383');

    fireEvent.click(screen.getByRole('button', { name: /Quarantined Phone Records/i }));
    expect(await screen.findByText('Quarantined Lead')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^Recover$/i }));

    await waitFor(() => {
      expect(leadDedupeApiService.resolveQuarantine).toHaveBeenCalledWith({
        leadId: '507f1f77bcf86cd799439022',
        action: 'RECOVER',
        overridePhone: undefined,
      });
      expect(mockSuccess).toHaveBeenCalled();
    });
  });
});
