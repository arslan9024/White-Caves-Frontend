import { describe, expect, it } from 'vitest';
import {
  buildOntologyPath,
  evaluateBranchAccess,
  parseOntologyPath,
  resolveLegacyFlatRoute,
  resolveRoleSubdomain,
} from '../subdomainOntology.fp';

describe('subdomainOntology.fp', () => {
  it('resolves all 4 production subdomains and local dev ?portal= fallback', () => {
    expect(resolveRoleSubdomain('md.whitecaves.com')).toBe('md');
    expect(resolveRoleSubdomain('captain.whitecaves.com')).toBe('captain');
    expect(resolveRoleSubdomain('hunter.whitecaves.com')).toBe('hunter');
    expect(resolveRoleSubdomain('employee.whitecaves.com')).toBe('employee');
    expect(resolveRoleSubdomain('localhost', '?portal=hunter')).toBe('hunter');
    expect(resolveRoleSubdomain('localhost', '')).toBe('md');
  });

  it('builds and parses canonical ontology paths', () => {
    const path = buildOntologyPath({
      branch: 'aicc-sanctum',
      actorId: 'md-01',
      taskSlug: 'command-overview',
    });
    expect(path).toBe('/aicc-sanctum/md-01/command-overview');

    const parsed = parseOntologyPath('/white-caves-hq/captain-jerry/floor-xp-routing/details');
    expect(parsed).toEqual({
      branch: 'white-caves-hq',
      actorId: 'captain-jerry',
      taskSlug: 'floor-xp-routing',
      restPath: '/details',
    });
    expect(parseOntologyPath('/unknown-branch/a/b')).toBeNull();
  });

  it('blocks hunter and employee from /aicc-sanctum and redirects to /white-caves-hq', () => {
    const hunterCheck = evaluateBranchAccess('hunter', '/aicc-sanctum/hunter-grant/aiams');
    expect(hunterCheck.allowed).toBe(false);
    expect(hunterCheck.redirectTo).toBe('/white-caves-hq/hunter-grant/inventory-scout');

    const employeeCheck = evaluateBranchAccess('employee', '/aicc-sanctum/emp-12/aiams');
    expect(employeeCheck.allowed).toBe(false);
    expect(employeeCheck.redirectTo).toBe('/white-caves-hq/emp-12/daily-workspace');

    expect(evaluateBranchAccess('md', '/aicc-sanctum/md-01/command-overview').allowed).toBe(true);
    expect(
      evaluateBranchAccess('captain', '/aicc-sanctum/captain-jerry/floor-xp-routing').allowed
    ).toBe(false);
  });

  it('maps legacy flat routes to canonical nested ontology paths', () => {
    expect(resolveLegacyFlatRoute('/tenancy-contract-studio', 'captain')).toBe(
      '/white-caves-hq/captain-jerry/tenancy-contract-studio'
    );
    expect(resolveLegacyFlatRoute('/dashboard/aiams', 'md')).toBe(
      '/aicc-sanctum/md-01/aiams-orchestration'
    );
    expect(resolveLegacyFlatRoute('/dashboard/aiams', 'hunter')).toBe(
      '/white-caves-hq/hunter-grant/aiams-orchestration'
    );
  });
});
