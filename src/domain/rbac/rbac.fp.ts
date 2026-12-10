/**
 * Pure Functional Programming RBAC Engine (AEG-043-P & Floor 1-13 Governance).
 * Side-effect-free permission predicates for White-Caves-Frontend.
 * Strictly < 120 lines (AEG-042).
 */

export const MANAGING_DIRECTOR_FLOOR = 13 as const;
export const EXECUTIVE_MIN_FLOOR = 10 as const;
export const LANDLORD_REVEAL_MIN_FLOOR = 5 as const;

export interface RbacUser {
  readonly id: string;
  readonly email?: string;
  readonly name?: string;
  readonly role: string;
  readonly floor: number;
  readonly permissions: readonly string[];
}

/**
 * Checks whether the user meets or exceeds `minFloor`.
 * Floor 13 (Managing Director) always overrides any floor requirement.
 */
export function canAccessFloor(user: RbacUser | null | undefined, minFloor: number): boolean {
  if (!user) return false;
  if (user.floor >= MANAGING_DIRECTOR_FLOOR) return true;
  return user.floor >= minFloor;
}

/**
 * Checks whether the user holds a specific permission string.
 * Floor 13 (Managing Director) or wildcard `*` grants all permissions.
 */
export function hasPermission(user: RbacUser | null | undefined, perm: string): boolean {
  if (!user) return false;
  if (user.floor >= MANAGING_DIRECTOR_FLOOR) return true;
  return user.permissions.includes('*') || user.permissions.includes(perm);
}

/**
 * AEG-043-P Privacy Rule: Landlord contact details are masked for public/junior tiers.
 * Requires Floor >= 5, explicit `landlord:reveal` permission, or Floor 13 MD override.
 */
export function canRevealLandlordContact(user: RbacUser | null | undefined): boolean {
  if (!user) return false;
  if (user.floor >= MANAGING_DIRECTOR_FLOOR) return true;
  return user.floor >= LANDLORD_REVEAL_MIN_FLOOR || user.permissions.includes('landlord:reveal');
}

/**
 * Checks whether the user is Executive tier (Floor 10+) or Managing Director (Floor 13).
 */
export function isExecutiveOrAbove(user: RbacUser | null | undefined): boolean {
  return canAccessFloor(user, EXECUTIVE_MIN_FLOOR);
}
