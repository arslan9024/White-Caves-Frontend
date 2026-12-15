import { describe, expect, it } from 'vitest';
import { buildArchitectureDagElements } from '../architectureTreeLayout.fp';

describe('buildArchitectureDagElements', () => {
  it('renders top-down DAG with shared diamond nodes and FIFO/MD counts', () => {
    const result = buildArchitectureDagElements('ALL', 5);
    expect(result.nodes.length).toBeGreaterThan(20);
    expect(result.edges.length).toBeGreaterThan(20);
    expect(result.totalPendingActions).toBeGreaterThan(0);
    expect(result.mdEscalationCount).toBeGreaterThan(0);

    const corpShell = result.nodes.find(n => n.id === 'CORPORATE_SHELL');
    expect(corpShell?.className).toContain('arch-dag-node--shared');

    const root = result.nodes.find(n => n.id === 'WHITE_CAVES');
    expect(root?.className).toContain('arch-dag-node--root');
  });

  it('filters exclusive branches cleanly', () => {
    const hubOnly = buildArchitectureDagElements('THE_HUB', 5);
    expect(hubOnly.nodes.some(n => n.id === 'FLOOR_13_MD_OFFICE')).toBe(true);
    expect(hubOnly.nodes.some(n => n.id === 'AICC_SANCTUM')).toBe(false);

    const sanctumOnly = buildArchitectureDagElements('AICC_SANCTUM', 5);
    expect(sanctumOnly.nodes.some(n => n.id === 'AICC_SANCTUM')).toBe(true);
    expect(sanctumOnly.nodes.some(n => n.id === 'FLOOR_13_MD_OFFICE')).toBe(false);
  });

  it('respects maxLevel filter', () => {
    const level1 = buildArchitectureDagElements('ALL', 1);
    expect(level1.nodes.every(n => ['WHITE_CAVES', 'THE_HUB', 'AICC_SANCTUM'].includes(n.id))).toBe(
      true
    );
  });
});
