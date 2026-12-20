import { describe, expect, it } from 'vitest';
import { filterAegisDirectors, resolveAegisDirector } from './aegisCommand.fp';
import { AEGIS_DIRECTOR_PROFILES } from './aegisCommand.constants';

describe('aegisCommand.fp', () => {
  it('contains all 12 AEGIS Engineering Directors with ontology triads', () => {
    expect(AEGIS_DIRECTOR_PROFILES).toHaveLength(12);
    for (const dir of AEGIS_DIRECTOR_PROFILES) {
      expect(dir.ontology.object).toBeTruthy();
      expect(dir.ontology.actor).toBeTruthy();
      expect(dir.ontology.action).toBeTruthy();
      expect(dir.tasks.length).toBeGreaterThan(0);
    }
  });

  it('resolves a director by id or handle', () => {
    const byId = resolveAegisDirector('aegis-dir-01');
    expect(byId?.name).toBe('@Turing');

    const byName = resolveAegisDirector('@Hejlsberg');
    expect(byName?.id).toBe('aegis-dir-02');
  });

  it('filters directors by query', () => {
    const matches = filterAegisDirectors('prisma');
    expect(matches.map(d => d.name)).toContain('@Codd');
  });
});
