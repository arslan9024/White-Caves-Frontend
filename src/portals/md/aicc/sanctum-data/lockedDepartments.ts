/**
 * lockedDepartments.ts — Immutable Canonical 12 Departments & 12 AI Directors
 *
 * LOCKED: Do not alter department codes, 3-part names, or AI Director assignments.
 * Any roster, UI, or governance module must import from this single source of truth.
 */

export interface LockedDepartment {
  readonly floor: number;
  readonly deptCode: string;
  readonly name: string;
  readonly dirCode: string;
  readonly directorName: string;
}

export const LOCKED_12_DEPARTMENTS: readonly LockedDepartment[] = Object.freeze([
  Object.freeze({
    floor: 1,
    deptCode: 'DEPT-01',
    name: 'Customer Experience, Concierge & Hospitality',
    dirCode: 'DIR-01',
    directorName: 'AI Corinne',
  }),
  Object.freeze({
    floor: 2,
    deptCode: 'DEPT-02',
    name: 'Marketing, Branding & Digital Acquisition',
    dirCode: 'DIR-02',
    directorName: 'AI Olivia',
  }),
  Object.freeze({
    floor: 3,
    deptCode: 'DEPT-03',
    name: 'Human Resources, Performance & Recruiting',
    dirCode: 'DIR-03',
    directorName: 'AI Selena',
  }),
  Object.freeze({
    floor: 4,
    deptCode: 'DEPT-04',
    name: 'Technology, Systems & Digital Infrastructure',
    dirCode: 'DIR-04',
    directorName: 'AI Aurora',
  }),
  Object.freeze({
    floor: 5,
    deptCode: 'DEPT-05',
    name: 'Sales, Services & Operations',
    dirCode: 'DIR-05',
    directorName: 'AI Clara',
  }),
  Object.freeze({
    floor: 6,
    deptCode: 'DEPT-06',
    name: 'Inventory, Portfolio & Asset Management',
    dirCode: 'DIR-06',
    directorName: 'AI Sentinel',
  }),
  Object.freeze({
    floor: 7,
    deptCode: 'DEPT-07',
    name: 'Partnerships, Alliances & Capital Growth',
    dirCode: 'DIR-07',
    directorName: 'AI Amira',
  }),
  Object.freeze({
    floor: 8,
    deptCode: 'DEPT-08',
    name: 'Media, Public Relations & Communications',
    dirCode: 'DIR-08',
    directorName: 'AI Maya',
  }),
  Object.freeze({
    floor: 9,
    deptCode: 'DEPT-09',
    name: 'Research, Analytics & Market Intelligence',
    dirCode: 'DIR-09',
    directorName: 'AI Elena',
  }),
  Object.freeze({
    floor: 10,
    deptCode: 'DEPT-10',
    name: 'Accounting, Finance & Tax',
    dirCode: 'DIR-10',
    directorName: 'AI Theodora',
  }),
  Object.freeze({
    floor: 11,
    deptCode: 'DEPT-11',
    name: 'Legal, Compliance & Audit',
    dirCode: 'DIR-11',
    directorName: 'AI Sofia',
  }),
  Object.freeze({
    floor: 12,
    deptCode: 'DEPT-12',
    name: 'Executive, Governance & Strategy',
    dirCode: 'DIR-12',
    directorName: 'AI Victoria',
  }),
]);
