import { useEffect, useState } from 'react';
import { useBackendStatus, type BackendHealthStatus } from '../../../hooks/useBackendStatus';

export function useBackendStatusBanner(pollIntervalMs?: number) {
  const { status, lastChecked, lastSyncedAt, lastHttpStatus, endpoint, retryNow } =
    useBackendStatus({ pollIntervalMs });
  const [dismissedStatus, setDismissedStatus] = useState<BackendHealthStatus | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  useEffect(() => {
    if (status === 'online') setDismissedStatus(null);
  }, [status]);

  return {
    status,
    lastChecked,
    lastSyncedAt: lastSyncedAt ?? null,
    lastHttpStatus: lastHttpStatus ?? null,
    endpoint: endpoint ?? '/api/health',
    retryNow: retryNow ?? (() => undefined),
    popoverOpen,
    togglePopover: () => setPopoverOpen(prev => !prev),
    closePopover: () => setPopoverOpen(false),
    visible: status !== 'online' && status !== dismissedStatus,
    dismiss: () => setDismissedStatus(status),
  };
}
