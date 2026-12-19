import { describe, expect, it } from 'vitest';
import {
  FLOOR_6_ACTIVITY_ROUTING,
  isDianaLockedToEmailCampaigns,
  routeBusinessActivityToSupervisor,
  routeTaskToSupervisor,
} from './supervisorRouting.fp';

describe('supervisorRouting.fp — Floor 6 Activity Split & Supervisor Locks', () => {
  it('routes off_plan_sale to Claire Sinclair (SUP-OP-06) and secondary_sale to Victoria Sterling (SUP-SM-06)', () => {
    const offPlan = routeTaskToSupervisor('off_plan_sale');
    expect(offPlan).toEqual({
      name: 'Claire Sinclair',
      floor: 6,
      department: 'Off-Plan Sales',
      roleCode: 'SUP-OP-06',
    });

    const secondary = routeTaskToSupervisor('secondary_sale');
    expect(secondary).toEqual({
      name: 'Victoria Sterling',
      floor: 6,
      department: 'Secondary Market Sales',
      roleCode: 'SUP-SM-06',
    });

    const leasing = routeTaskToSupervisor('leasing_deal');
    expect(leasing.name).toBe('Daisy');
    expect(leasing.roleCode).toBe('SUP-LS-06');
  });

  it('exposes FLOOR_6_ACTIVITY_ROUTING and normalizes business activity aliases', () => {
    expect(FLOOR_6_ACTIVITY_ROUTING.OFF_PLAN_PRIMARY.requiresTrusteeGate).toBe(false);
    expect(FLOOR_6_ACTIVITY_ROUTING.SECONDARY_RESALE.requiresTrusteeGate).toBe(true);

    const primary = routeBusinessActivityToSupervisor('OFF_PLAN_PRIMARY');
    expect(primary?.supervisorCode).toBe('SUP-OP-06');
    expect(primary?.actorId).toBe('EMP-CLAIRE');

    const resale = routeBusinessActivityToSupervisor('secondary');
    expect(resale?.supervisorCode).toBe('SUP-SM-06');
    expect(resale?.actorId).toBe('EMP-VICTORIA');

    expect(routeBusinessActivityToSupervisor('unknown')).toBeNull();
  });

  it('keeps Diana locked strictly to email_campaign tasks', () => {
    expect(isDianaLockedToEmailCampaigns('Diana', 'email_campaign')).toBe(false);
    expect(isDianaLockedToEmailCampaigns('Diana', 'secondary_sale')).toBe(true);
    expect(isDianaLockedToEmailCampaigns('Victoria Sterling', 'secondary_sale')).toBe(false);
  });
});
