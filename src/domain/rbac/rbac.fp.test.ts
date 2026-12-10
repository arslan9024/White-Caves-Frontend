import { describe, expect, it } from 'vitest';
import {
  canAccessFloor,
  canRevealLandlordContact,
  hasPermission,
  isExecutiveOrAbove,
  type RbacUser,
} from './rbac.fp';

const juniorBroker: RbacUser = {
  id: 'u-1',
  role: 'BROKER',
  floor: 2,
  permissions: ['leads:read'],
};

const seniorManager: RbacUser = {
  id: 'u-5',
  role: 'MANAGER',
  floor: 5,
  permissions: ['leads:read', 'deals:write'],
};

const executiveUser: RbacUser = {
  id: 'u-10',
  role: 'DIRECTOR',
  floor: 10,
  permissions: ['analytics:read'],
};

const managingDirector: RbacUser = {
  id: 'u-13',
  role: 'MANAGING_DIRECTOR',
  floor: 13,
  permissions: [],
};

describe('rbac.fp (Pure FP RBAC Engine)', () => {
  it('enforces Floor 1-13 boundaries and rejects null users', () => {
    expect(canAccessFloor(null, 1)).toBe(false);
    expect(canAccessFloor(juniorBroker, 2)).toBe(true);
    expect(canAccessFloor(juniorBroker, 5)).toBe(false);
    expect(canAccessFloor(seniorManager, 5)).toBe(true);
  });

  it('honors Floor 13 Managing Director override for all floors and permissions', () => {
    expect(canAccessFloor(managingDirector, 13)).toBe(true);
    expect(canAccessFloor(managingDirector, 99)).toBe(true);
    expect(hasPermission(managingDirector, 'any:arbitrary:perm')).toBe(true);
    expect(canRevealLandlordContact(managingDirector)).toBe(true);
    expect(isExecutiveOrAbove(managingDirector)).toBe(true);
  });

  it('enforces AEG-043-P landlord contact reveal rules', () => {
    expect(canRevealLandlordContact(null)).toBe(false);
    expect(canRevealLandlordContact(juniorBroker)).toBe(false);
    expect(canRevealLandlordContact(seniorManager)).toBe(true);
    expect(
      canRevealLandlordContact({
        ...juniorBroker,
        permissions: ['landlord:reveal'],
      })
    ).toBe(true);
  });

  it('checks executive tier (Floor 10+) and explicit permissions', () => {
    expect(isExecutiveOrAbove(seniorManager)).toBe(false);
    expect(isExecutiveOrAbove(executiveUser)).toBe(true);
    expect(hasPermission(juniorBroker, 'leads:read')).toBe(true);
    expect(hasPermission(juniorBroker, 'deals:write')).toBe(false);
  });
});
