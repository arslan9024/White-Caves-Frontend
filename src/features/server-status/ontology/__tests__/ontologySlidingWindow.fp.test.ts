import { describe, expect, it } from 'vitest';
import {
  computePageBounds,
  extractAncestorIds,
  mergeChildrenIntoFlatMap,
  sliceSlidingDepthWindow,
  stripPrivateOntologyFields,
  type OntologyTreeNode,
} from '../ontologySlidingWindow.fp';

function makeNode(
  id: string,
  parentId: string | null,
  tier: 0 | 1 | 2 | 3 | 4,
  path: string
): OntologyTreeNode {
  return {
    id,
    parentId,
    branch: 'THE_HUB',
    tier,
    path,
    objectLabel: id,
    actorName: `Actor ${id}`,
    slotStatus: 'ACTIVE',
    childCount: 0,
  };
}

describe('ontologySlidingWindow.fp', () => {
  it('computes exact 3-page boundaries for 108-node tiers with limit=36', () => {
    expect(computePageBounds(0, 108, 36)).toEqual({
      page: 1,
      totalPages: 3,
      startIndex: 1,
      endIndex: 36,
      totalItems: 108,
    });
    expect(computePageBounds(36, 108, 36)).toEqual({
      page: 2,
      totalPages: 3,
      startIndex: 37,
      endIndex: 72,
      totalItems: 108,
    });
    expect(computePageBounds(72, 108, 36)).toEqual({
      page: 3,
      totalPages: 3,
      startIndex: 73,
      endIndex: 108,
      totalItems: 108,
    });
  });

  it('extracts ancestor IDs from materializedPath', () => {
    expect(extractAncestorIds('/WHITE_CAVES/THE_HUB/DEPT_01/DEPT_01_MGR_001')).toEqual([
      'WHITE_CAVES',
      'THE_HUB',
      'DEPT_01',
    ]);
  });

  it('slices sliding depth window for 1, 2, and 3 levels', () => {
    const map = mergeChildrenIntoFlatMap(new Map(), [
      makeNode('ROOT', null, 0, '/ROOT'),
      makeNode('L1', 'ROOT', 1, '/ROOT/L1'),
      makeNode('L2', 'L1', 2, '/ROOT/L1/L2'),
      makeNode('L3', 'L2', 3, '/ROOT/L1/L2/L3'),
    ]);

    expect(sliceSlidingDepthWindow(map, 'ROOT', 1).map(n => n.id)).toEqual(['ROOT', 'L1']);
    expect(sliceSlidingDepthWindow(map, 'ROOT', 2).map(n => n.id)).toEqual(['ROOT', 'L1', 'L2']);
    expect(sliceSlidingDepthWindow(map, 'ROOT', 3).map(n => n.id)).toEqual([
      'ROOT',
      'L1',
      'L2',
      'L3',
    ]);
  });

  it('strips AEG-043-P forbidden private fields', () => {
    const clean = stripPrivateOntologyFields({
      id: 'UNIT_01',
      objectLabel: 'Unit 01',
      doorNumber: '101',
      plotNumber: 'P-99',
      sdNumber: 'SD-1',
      municipalityNo: 'M-1',
      dewaPremiseNo: 'D-1',
      ownerMobile: '+971500000000',
    });

    expect(clean).toEqual({ id: 'UNIT_01', objectLabel: 'Unit 01' });
  });
});
