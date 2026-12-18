import React from 'react';
import type { JobOfferStatus } from './hrOffers.types';

const STATUS_LABELS: Record<JobOfferStatus, string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  SENT: 'Sent',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  EXPIRED: 'Expired',
  WITHDRAWN: 'Withdrawn',
};

export const OfferStatusBadge: React.FC<{ status: JobOfferStatus }> = ({ status }) => {
  const modifier = status.toLowerCase().replace(/_/g, '-');
  return (
    <span className={`hr-offer-badge hr-offer-badge--${modifier}`}>{STATUS_LABELS[status]}</span>
  );
};
