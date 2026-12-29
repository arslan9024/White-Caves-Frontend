/**
 * hrOffers.constants.ts — Single Source of Truth Constants for Floor 3 HR Offers UI (AEG-042)
 */

import { DEFAULT_COMMISSION_SLABS } from '../../../shared/contracts/commissionSlab.fp';
import type { JobOfferFormValues } from './hrOffers.types';

export const HR_OFFERS_API_BASE = '/api/hr/offers';
export const PUBLIC_HR_OFFERS_API_BASE = '/api/public/hr-offers';
export const COPY_FEEDBACK_RESET_MS = 2000;

export const HIRING_DEPARTMENT_OPTIONS = [
  { code: 'DEPT-05', label: 'DEPT-05 — Sales, Services & Operations' },
  { code: 'DEPT-06', label: 'DEPT-06 — Inventory, Portfolio & Leasing' },
  { code: 'DEPT-02', label: 'DEPT-02 — Marketing & Digital Acquisition' },
  { code: 'DEPT-03', label: 'DEPT-03 — Human Resources & Recruiting' },
] as const;

export const HIRING_DIVISION_OPTIONS = [
  { code: 'DIV-05-1', dept: 'DEPT-05', label: 'DIV-05-1 — Developer Off-Plan Launch Sales' },
  { code: 'DIV-05-2', dept: 'DEPT-05', label: 'DIV-05-2 — Luxury Secondary Resales & Villas' },
  { code: 'DIV-05-3', dept: 'DEPT-05', label: 'DIV-05-3 — Commercial Real Estate & Investment' },
  { code: 'DIV-06-3', dept: 'DEPT-06', label: 'DIV-06-3 — Residential Leasing & Tenancy' },
  {
    code: 'DIV-03-1',
    dept: 'DEPT-03',
    label: 'DIV-03-1 — Executive Headhunting & Talent Sourcing',
  },
] as const;

export const JOB_ROLE_OPTIONS: readonly { readonly title: string; readonly trackNote: string }[] = [
  { title: 'Department Director (Corporate Floor Head)', trackNote: 'EXPERIENCED only' },
  { title: 'Division Manager', trackNote: 'EXPERIENCED only' },
  { title: 'Assistant Manager (Unit Lead)', trackNote: 'EXPERIENCED only' },
  { title: 'Operations / Squad Supervisor', trackNote: 'EXPERIENCED only' },
  { title: 'Sales & Leasing Team Leader', trackNote: 'EXPERIENCED only' },
  { title: 'Senior Property Consultant (Secondary/Offplan)', trackNote: 'EXPERIENCED only' },
  { title: 'Sales & Leasing Agent (Secondary/Offplan)', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Leasing Consultant (Residential & Commercial)', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Fresher / Trainee Property Consultant', trackNote: 'FRESHER' },
  { title: 'HR & Talent Acquisition Specialist', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'RERA & DLD Compliance Officer', trackNote: 'EXPERIENCED only' },
  { title: 'Real Estate Accountant / Commission Analyst', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Digital Marketing & Portal Specialist', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'IT & CRM Systems Specialist', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Customer Experience & VIP Concierge Specialist', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Property Management & Handover Coordinator', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Investment & Portfolio Advisory Analyst', trackNote: 'EXPERIENCED only' },
  { title: 'Business Operations & Admin Coordinator', trackNote: 'EXPERIENCED / FRESHER' },
  { title: 'Executive Office & MD Coordinator', trackNote: 'EXPERIENCED only' },
] as const;

export const DEFAULT_OFFER_FORM_VALUES: JobOfferFormValues = {
  applicantFullName: '',
  applicantEmail: '',
  applicantPhone: '',
  applicantVisaType: 'Own / Spouse / Freelance Residency Visa',
  applicantVisaExpiry: '',
  positionTitle: 'Senior Manager - Sales & Leasing',
  jobRole: 'Sales & Leasing Agent (Secondary/Offplan)',
  hiringDepartmentCode: 'DEPT-05',
  hiringDivisionCode: 'DIV-05-2',
  workLocation: 'Dubai, UAE',
  remunerationModel: 'COMMISSION_ONLY',
  basicSalaryAed: null,
  commissionMode: 'PROGRESSIVE',
  commissionSlabs: DEFAULT_COMMISSION_SLABS.map(t => ({ ...t })),
  workSupport: {
    secondaryPortals: ['Bayut', 'Dubizzle'],
    offplanMarketing: ['Marketing Videos', 'Social Media Ad Campaigns'],
    companySimProvided: true,
    workPermitSponsored: true,
    brokerCardSponsored: true,
  },
  probationMonths: 6,
  candidateTrack: 'FRESHER',
  requiredDealsInProbation: 1,
  sponsorshipReviewMonths: 12,
  annualLeaveRule: { daysAfter6Months: 15, daysAfter1Year: 30 },
  proposedJoiningDate: new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10),
  workingSchedule: {
    weekdays: 'Mon - Fri: 9:30 AM - 6:30 PM',
    saturday: 'Sat: 9:30 AM - 2:30 PM',
    holiday: 'Sunday',
    flexibleForAgents: true,
  },
  postProbationRewards: ['Company VISA', 'Medical Insurance'],
  reviewCriteria: [
    'Sales & Leasing Deals',
    'Dedication',
    'Professionalism',
    'Integrity',
    'Initiative',
    'Accountability',
    'Teamwork',
  ],
  customNotes: '',
};
