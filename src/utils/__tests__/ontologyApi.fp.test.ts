import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import portsManifest from '../../../ports.manifest.json';
import {
  fetchOntologySummary,
  fetchOntologyObjects,
  fetchOntologyActors,
  fetchOntologyActions,
} from '../ontologyApi.fp';

describe('ontologyApi.fp', () => {
  const baseUrl = `http://localhost:${portsManifest.ports.server}/api/aegis/ontology`;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resolves canonical :5000 endpoint for /summary', async () => {
    const mockSummary = {
      objectCount: 15,
      actorCount: 12,
      actionCount: 8,
      healthParity: 'SYNCED',
      updatedAt: '2026-12-15T12:00:00Z',
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockSummary,
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchOntologySummary();
    expect(fetchMock).toHaveBeenCalledWith(`${baseUrl}/summary`);
    expect(result).toEqual(mockSummary);
  });

  it('maps /objects response array', async () => {
    const objects = [
      {
        id: 'white-caves',
        name: 'WhiteCaves',
        level: 0,
        stereotype: 'ROOT',
        parentIds: [],
        childIds: ['the-hub', 'aicc-sanctum'],
      },
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ objects }),
      })
    );

    const result = await fetchOntologyObjects();
    expect(result).toEqual(objects);
  });

  it('passes branch query param to /actors when specified', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ actors: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchOntologyActors('AICC_SANCTUM');
    expect(fetchMock).toHaveBeenCalledWith(`${baseUrl}/actors?branch=AICC_SANCTUM`);

    await fetchOntologyActors('ALL');
    expect(fetchMock).toHaveBeenCalledWith(`${baseUrl}/actors`);
  });

  it('throws descriptive error on non-OK HTTP response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
      })
    );

    await expect(fetchOntologyActions()).rejects.toThrow('Ontology API error (503): /actions');
  });
});
