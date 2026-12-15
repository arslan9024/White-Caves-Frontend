import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../../__tests__/utils/test-helpers';
import { OntologyLayout } from '../OntologyLayout';
import * as ontologyApi from '../../../../utils/ontologyApi.fp';

describe('OntologyLayout', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(ontologyApi, 'fetchOntologySummary').mockResolvedValue({
      objectCount: 15,
      actorCount: 9,
      actionCount: 6,
      healthParity: 'SYNCED',
      updatedAt: '2026-12-15T12:00:00Z',
    });
  });

  it('renders inner navigation tabs and live counts', async () => {
    renderWithProviders(
      <OntologyLayout>
        <div data-testid="ontology-child">Child Content</div>
      </OntologyLayout>
    );

    expect(screen.getByText('SRE Ontology Hub')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Objects/i })).toHaveAttribute(
      'href',
      '/server-status/ontology/objects'
    );
    expect(screen.getByRole('link', { name: /Actors/i })).toHaveAttribute(
      'href',
      '/server-status/ontology/actors'
    );
    expect(screen.getByRole('link', { name: /Actions/i })).toHaveAttribute(
      'href',
      '/server-status/ontology/actions'
    );
    expect(screen.getByTestId('ontology-child')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('15')).toBeInTheDocument();
      expect(screen.getByText('9')).toBeInTheDocument();
      expect(screen.getByText('6')).toBeInTheDocument();
    });
  });
});
