/**
 * Pure functional JWT token storage, parsing, and validation helpers.
 * Ensures deterministic payload extraction for AuthSessionContext.
 */

import {
  normalizeRbacRole,
  resolveAssignedFloors,
  type RbacRole,
} from '../domains/rbac/rbacPolicy.fp';

export interface AuthXpBreakdown {
  floor6Xp: number;
  floor7Xp: number;
  totalXp: number;
}

export interface DecodedAuthPayload {
  userId: string;
  name: string;
  role: RbacRole;
  assignedFloors: number[];
  xp: AuthXpBreakdown;
  isEmployee: boolean;
  exp?: number;
}

const TOKEN_STORAGE_KEY = 'wc_auth_token';

export function readStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeStoredAuthToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function decodeJwtPayload(token: string): DecodedAuthPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    const raw = JSON.parse(json) as Record<string, unknown>;
    const role = normalizeRbacRole(typeof raw.role === 'string' ? raw.role : undefined);
    const assignedFloors = resolveAssignedFloors(
      role,
      Array.isArray(raw.assignedFloors) ? (raw.assignedFloors as number[]) : undefined
    );
    const rawXp = (raw.xp && typeof raw.xp === 'object' ? raw.xp : {}) as Record<string, unknown>;
    const floor6Xp = typeof rawXp.floor6Xp === 'number' ? rawXp.floor6Xp : 0;
    const floor7Xp = typeof rawXp.floor7Xp === 'number' ? rawXp.floor7Xp : 0;
    const totalXp = typeof rawXp.totalXp === 'number' ? rawXp.totalXp : floor6Xp + floor7Xp;

    return {
      userId: String(raw.userId ?? raw.sub ?? ''),
      name: String(raw.name ?? ''),
      role,
      assignedFloors,
      xp: { floor6Xp, floor7Xp, totalXp },
      isEmployee: typeof raw.isEmployee === 'boolean' ? raw.isEmployee : role !== 'hunter',
      exp: typeof raw.exp === 'number' ? raw.exp : undefined,
    };
  } catch {
    return null;
  }
}

export function isJwtExpired(
  payload: DecodedAuthPayload | null,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  if (!payload) return true;
  if (typeof payload.exp !== 'number') return false;
  return payload.exp <= nowSeconds;
}
