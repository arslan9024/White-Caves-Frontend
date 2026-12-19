/**
 * leasingPipeline.data.ts — Canonical 8-Stage Leasing Pipeline & DMS/TMS Mapping (AEG-042)
 *
 * Single Source of Truth for White Caves CRM Leasing views, DMS department ownership,
 * and AI Zoe top-to-bottom Supervisor Chain attribution.
 */

import type { LeasingStageDefinition } from './leasingPipeline.types';

export const LEASING_PIPELINE_STAGES: readonly LeasingStageDefinition[] = [
  {
    stage: 1,
    name: 'Inventory Sourcing & Landlord Onboarding',
    departmentOwner: 'Compliance & Legal Dept',
    supervisorActor: 'SUP-01-1-01-1',
    mandatoryGate: 'Title Deed Verified + AML/KYC Cleared',
    ontologyObjects: ['Property', 'Landlord', 'HunterScout'],
  },
  {
    stage: 2,
    name: 'Listing Creation & Privacy Masking',
    departmentOwner: 'Marketing & Social Dept',
    supervisorActor: 'SUP-02-1-01-1',
    mandatoryGate: 'Trakheesi Permit + QR Code + AEG-043-P Privacy Mask',
    ontologyObjects: ['Property'],
  },
  {
    stage: 3,
    name: 'Portal & Social Media Syndication',
    departmentOwner: 'Marketing & Social Dept',
    supervisorActor: 'SUP-02-1-02-1',
    mandatoryGate: 'Portal XML Feed + SocialPostQueue UTM Tag',
    ontologyObjects: ['PortalSyncLog', 'SocialPostQueue'],
  },
  {
    stage: 4,
    name: 'Lead Capture & Qualification',
    departmentOwner: 'Leasing Operations Dept',
    supervisorActor: 'SUP-03-1-01-1',
    mandatoryGate: 'Deduplication Hash + WhatsApp Blue-Tick Temperature',
    ontologyObjects: ['Lead', 'Tenant', 'CoBrokerAgent'],
  },
  {
    stage: 5,
    name: 'Viewing Scheduling & Community Gate Pass',
    departmentOwner: 'Leasing Operations Dept',
    supervisorActor: 'SUP-03-1-02-1',
    mandatoryGate: 'DAMAC Hills 2 Gate Pass Approved + Viewing Outcome Logged',
    ontologyObjects: ['Viewing', 'Property', 'Lead'],
  },
  {
    stage: 6,
    name: 'Offer Negotiation & Dual-Party Approval',
    departmentOwner: 'Leasing Operations Dept',
    supervisorActor: 'SUP-03-1-03-1',
    mandatoryGate: 'Tenant + Landlord Dual-Party Approval Lock',
    ontologyObjects: ['Offer', 'Tenant', 'Landlord'],
  },
  {
    stage: 7,
    name: 'Tenancy Contract, PDC & Ejari Execution',
    departmentOwner: 'Compliance & Legal Dept',
    supervisorActor: 'SUP-01-1-02-1',
    mandatoryGate: 'Ejari Registered + DEWA Activated Prior to Key Handover',
    ontologyObjects: ['Lease', 'PDCSchedule'],
  },
  {
    stage: 8,
    name: 'Commission Invoicing, Receipt & 5% UAE VAT Ledger',
    departmentOwner: 'Finance & Accounts Dept',
    supervisorActor: 'SUP-04-1-01-1',
    mandatoryGate: 'FTA Sequential Tax Invoice + Company TRN + Payment Receipt',
    ontologyObjects: ['Invoice', 'Commission', 'CommissionSplit'],
  },
] as const;
