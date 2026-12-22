export interface BulkStatusOption {
  readonly value: string;
  readonly label: string;
  readonly dotClass: string;
}

export interface BulkFurnishingOption {
  readonly value: string;
  readonly label: string;
}

export interface BulkNotificationTemplate {
  readonly label: string;
  readonly message: string;
  readonly type: 'info' | 'warning' | 'urgent';
}

export const BULK_STATUS_OPTIONS: readonly BulkStatusOption[] = [
  { value: 'available', label: 'Available', dotClass: 'status-color--available' },
  { value: 'occupied', label: 'Occupied', dotClass: 'status-color--occupied' },
  { value: 'maintenance', label: 'Maintenance', dotClass: 'status-color--maintenance' },
  { value: 'ready_for_leasing', label: 'Ready for Leasing', dotClass: 'status-color--ready' },
  { value: 'offer_in_progress', label: 'Offer In Progress', dotClass: 'status-color--offer' },
  {
    value: 'contract_generation',
    label: 'Contract Generation',
    dotClass: 'status-color--contract',
  },
  { value: 'archived', label: 'Archived', dotClass: 'status-color--archived' },
];

export const BULK_FURNISHING_OPTIONS: readonly BulkFurnishingOption[] = [
  { value: 'unfurnished', label: 'Unfurnished' },
  { value: 'semi-furnished', label: 'Semi-Furnished' },
  { value: 'furnished', label: 'Furnished' },
  { value: 'luxury-furnished', label: 'Luxury Furnished' },
];

export const BULK_NOTIFICATION_TEMPLATES: readonly BulkNotificationTemplate[] = [
  {
    label: 'Viewings Available',
    message:
      'These properties are now available for viewings. Please schedule appointments with interested clients.',
    type: 'info',
  },
  {
    label: 'Price Update',
    message:
      'The rental rates for these properties have been updated. Please inform clients accordingly.',
    type: 'info',
  },
  {
    label: 'Maintenance Notice',
    message: 'These properties are scheduled for maintenance. Please coordinate with tenants.',
    type: 'warning',
  },
  {
    label: 'Lease Renewal',
    message:
      'Lease renewal documents are ready for the following properties. Please contact tenants.',
    type: 'info',
  },
];
