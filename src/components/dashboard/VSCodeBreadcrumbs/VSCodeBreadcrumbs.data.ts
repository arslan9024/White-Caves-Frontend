// FILE: src/components/dashboard/VSCodeBreadcrumbs/VSCodeBreadcrumbs.data.ts
/**
 * White Caves Real Estate LLC - VSCode Breadcrumbs Static Dictionaries
 * Standard: AEGIS Canonical 12-Way Architecture Standard
 * Single Purpose File Law: < 350 lines
 */

export interface SubsystemMetadata {
  label: string;
  icon: string;
  root: string;
  collections: Array<{ id: string; label: string; route: string }>;
}

export const CANONICAL_SUBSYSTEM_MAP: Record<string, SubsystemMetadata> = {
  pms: {
    label: 'PMS: Property Portfolio',
    icon: '🏢',
    root: '/dashboard/pms/properties',
    collections: [
      { id: 'properties', label: 'Units Inventory', route: '/dashboard/pms/properties' },
      { id: 'clusters', label: 'Dubai Clusters', route: '/dashboard/pms/properties/clusters' },
    ],
  },
  dms: {
    label: 'DMS: Corporate Departments',
    icon: '🏛️',
    root: '/dashboard/dms/departments',
    collections: [
      { id: 'departments', label: '12 Corporate Slots', route: '/dashboard/dms/departments/slots' },
      {
        id: 'pillars',
        label: '7 Operational Pillars',
        route: '/dashboard/dms/departments/pillars',
      },
    ],
  },
  ems: {
    label: 'EMS: Staff & Specialists',
    icon: '👥',
    root: '/dashboard/ems/employees',
    collections: [
      { id: 'employees', label: '121 Staff Roster', route: '/dashboard/ems/employees/roster' },
      {
        id: 'supervisors',
        label: 'Supervisors Pool',
        route: '/dashboard/ems/employees/supervisors',
      },
      { id: 'directors', label: '12 Dept Directors', route: '/dashboard/ems/employees/directors' },
    ],
  },
  aiams: {
    label: 'AIAMS: AI Assistants Hub',
    icon: '🤖',
    root: '/dashboard/aiams/assistants',
    collections: [
      { id: 'assistants', label: '121+ AI Agents CRUD', route: '/dashboard/aiams/assistants' },
      {
        id: 'directors',
        label: '12 Dept AI Directors',
        route: '/dashboard/aiams/assistants/directors',
      },
      {
        id: 'supervisors',
        label: '108 AI Supervisors',
        route: '/dashboard/aiams/assistants/supervisors',
      },
    ],
  },
  tms: {
    label: 'TMS: Statutory Tasks',
    icon: '📋',
    root: '/dashboard/tms/tasks',
    collections: [
      { id: 'tasks', label: '200+ Statutory Tasks', route: '/dashboard/tms/tasks/catalog' },
      { id: 'categories', label: 'Pillars & Categories', route: '/dashboard/tms/tasks/categories' },
    ],
  },
  fms: {
    label: 'FMS: Deals & Escrow',
    icon: '💼',
    root: '/dashboard/fms/deals',
    collections: [
      { id: 'deals', label: 'Active Pipeline', route: '/dashboard/fms/deals/pipeline' },
      { id: 'escrow', label: 'Escrow Accounts', route: '/dashboard/fms/deals/escrow' },
    ],
  },
  cms: {
    label: 'CMS: Client & Lead Directory',
    icon: '🎯',
    root: '/dashboard/cms/customers',
    collections: [
      { id: 'customers', label: 'Client Leads', route: '/dashboard/cms/customers/leads' },
      { id: 'investors', label: 'VIP Investors', route: '/dashboard/cms/customers/investors' },
    ],
  },
  dvs: {
    label: 'DVS: Document Vault & OCR',
    icon: '🔒',
    root: '/dashboard/dvs/documents',
    collections: [
      { id: 'documents', label: 'Vault Documents', route: '/dashboard/dvs/documents/vault' },
      { id: 'compliance', label: 'RERA Compliance', route: '/dashboard/dvs/documents/compliance' },
    ],
  },
  lms: {
    label: 'LMS: Merit XP Leaderboard',
    icon: '🏆',
    root: '/dashboard/lms/leaderboard',
    collections: [
      { id: 'leaderboard', label: 'Merit Rankings', route: '/dashboard/lms/leaderboard/rankings' },
      { id: 'tiers', label: 'Tiers L0-L5', route: '/dashboard/lms/leaderboard/tiers' },
    ],
  },
  erms: {
    label: 'ERMS: Relational Mesh',
    icon: '🕸️',
    root: '/dashboard/erms/relationships',
    collections: [
      { id: 'relationships', label: 'Relational Matrix', route: '/dashboard/erms/relationships' },
      { id: 'entities', label: 'Entities CRUD Hub', route: '/dashboard/erms/entities' },
      { id: 'erd', label: 'UML ERD Visualizer', route: '/dashboard/erms/erd' },
    ],
  },
  rms: {
    label: 'RMS: Roles & Privileges',
    icon: '🛡️',
    root: '/dashboard/rms/roles',
    collections: [{ id: 'roles', label: 'Role Catalog', route: '/dashboard/rms/roles' }],
  },
};

export const LEGACY_FALLBACK_ALIASES: Record<string, string> = {
  departments: 'dms',
  employees: 'ems',
  aiams: 'aiams',
  tasks: 'tms',
  REproperties: 'pms',
  properties: 'pms',
  deals: 'fms',
  customers: 'cms',
  documents: 'dvs',
  leaderboard: 'lms',
  relationships: 'erms',
  roles: 'rms',
};

export const SUPERVISOR_WORKBENCH_LABELS: Record<string, { label: string; route: string }> = {
  zoe: { label: 'AI Zoe (WC-COO-01) · COO Console', route: '/dashboard/zoe' },
  diana: { label: 'AI Diana (SUP-02-6-01-1) · Owner Email', route: '/dashboard/diana' },
  daisy: { label: 'AI Daisy (SUP-05-2-01-1) · Leasing CRM', route: '/dashboard/leasing' },
  leasing: { label: 'AI Daisy (SUP-05-2-01-1) · Leasing CRM', route: '/dashboard/leasing' },
  mary: { label: 'AI Mary (SUP-06-1-01-1) · DH2 Inventory', route: '/dashboard/inventory' },
  inventory: { label: 'AI Mary (SUP-06-1-01-1) · DH2 Inventory', route: '/dashboard/inventory' },
  linda: {
    label: 'AI Linda (SUP-08-1-01-1) · WhatsApp Fleet',
    route: '/server-status/linda-nina/inbox3',
  },
  henry: { label: 'AI Henry (SUP-11-1-01-1) · Records & Drive', route: '/dashboard/henry' },
  'leasing-cockpit': {
    label: 'MD Daily Leasing Cockpit (DH2)',
    route: '/dashboard/leasing-cockpit',
  },
};

export const SUPERVISOR_SIBLINGS = [
  { id: 'COCKPIT', label: 'MD Executive Cockpit', route: '/dashboard' },
  { id: 'SANCTUM', label: 'AICC-Sanctum 8-Tier Command', route: '/aicc-sanctum' },
  { id: 'ZOE', label: 'AI Zoe · COO Console', route: '/dashboard/zoe' },
  { id: 'MARY', label: 'AI Mary (SUP-06-1-01-1) · DH2 Inventory', route: '/dashboard/inventory' },
  {
    id: 'LINDA',
    label: 'AI Linda (SUP-08-1-01-1) · WhatsApp Fleet',
    route: '/server-status/linda-nina/inbox3',
  },
  { id: 'DIANA', label: 'AI Diana (SUP-02-6-01-1) · Owner Email', route: '/dashboard/diana' },
  { id: 'DAISY', label: 'AI Daisy (SUP-05-2-01-1) · Leasing CRM', route: '/dashboard/leasing' },
  { id: 'HENRY', label: 'AI Henry (SUP-11-1-01-1) · Records & Drive', route: '/dashboard/henry' },
  { id: 'LEASING-COCKPIT', label: 'MD Daily Leasing Cockpit', route: '/dashboard/leasing-cockpit' },
];
