import React from 'react';
import { formatDubaiTimestamp } from '../../../hooks/backendResilience.fp';
import type { BackendStatusBannerProps } from './BackendStatusBanner.config';
import { BANNER_MESSAGES } from './BackendStatusBanner.data';
import { useBackendStatusBanner } from './BackendStatusBanner.logic';
import {
  BannerMessage,
  BannerWrapper,
  DismissButton,
  FooterStatusContainer,
  RetryButton,
  StatusDot,
  StatusPopover,
} from './BackendStatusBanner.styles';

export const BackendStatusBanner = ({ pollIntervalMs }: BackendStatusBannerProps) => {
  const {
    status,
    lastSyncedAt,
    lastHttpStatus,
    endpoint,
    retryNow,
    popoverOpen,
    togglePopover,
    visible,
    dismiss,
  } = useBackendStatusBanner(pollIntervalMs);

  if (!visible || status === 'online') return null;

  return (
    <FooterStatusContainer>
      {popoverOpen && (
        <StatusPopover role="dialog" aria-label="Server connection details">
          <div>
            <strong>Last sync (Dubai):</strong> {formatDubaiTimestamp(lastSyncedAt)}
          </div>
          <div>
            <strong>Endpoint:</strong> {endpoint}
          </div>
          <div>
            <strong>Last HTTP:</strong> {lastHttpStatus ?? 'N/A'}
          </div>
        </StatusPopover>
      )}
      <BannerWrapper role="status" aria-live="polite" data-status={status}>
        <StatusDot $status={status} aria-hidden="true" />
        <BannerMessage type="button" onClick={togglePopover} title="View connection details">
          {BANNER_MESSAGES[status]}
        </BannerMessage>
        <RetryButton type="button" onClick={retryNow}>
          Retry Now
        </RetryButton>
        <DismissButton type="button" aria-label="Dismiss server status banner" onClick={dismiss}>
          ×
        </DismissButton>
      </BannerWrapper>
    </FooterStatusContainer>
  );
};
