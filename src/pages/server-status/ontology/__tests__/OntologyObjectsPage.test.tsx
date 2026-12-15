import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../../__tests__/utils/test-helpers';
import { OntologyObjectsPage } from '../OntologyObjectsPage';
import * as ontologyApi from '../../../../utils/ontologyApi.fp';

describe('OntologyObjectsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders WhiteCaves root, branches, and department registry', async () => {
    vi.spyOn(ontologyApi, 'fetchOntologyObjects').mockResolvedValue([
      {
        id: 'white-caves',
        name: 'WhiteCaves',
        level: 0,
        stereotype: 'ROOT',
        parentIds: [],
        childIds: ['the-hub', 'aicc-sanctum'],
      },
      {
        id: 'the-hub',
        name: 'TheHub',
        level: 1,
        stereotype: 'BRANCH',
        parentIds: ['white-caves'],
        childIds: ['dept-01'],
      },
      {
        id: 'aicc-sanctum',
        name: 'AICCSanctum',
        level: 1,
        stereotype: 'BRANCH',
        parentIds: ['white-caves'],
        childIds: [],
      },
      {
        id: 'dept-01',
        name: 'DEPT-01 Executive',
        level: 2,
        stereotype: 'REGISTRY_CONTAINER',
        parentIds: ['the-hub'],
        childIds: [],
      },
    ]);

    renderWithProviders(<OntologyObjectsPage />);

    await waitFor(() => {
      expect(screen.getByText(/WhiteCaves/)).toBeInTheDocument();
      expect(screen.getByText(/TheHub/)).toBeInTheDocument();
      expect(screen.getByText(/AICCSanctum/)).toBeInTheDocument();
      expect(screen.getByText(/DEPT-01 Executive/)).toBeInTheDocument();
    });
  });

  it('renders error state when fetch fails', async () => {
    vi.spyOn(ontologyApi, 'fetchOntologyObjects').mockRejectedValue(
      new Error('Ontology API error (500): /objects')
    );

    renderWithProviders(<OntologyObjectsPage />);

    await waitFor(() => {
      expect(screen.getByText(/Ontology API error \(500\)/i)).toBeInTheDocument();
    });
  });
});
