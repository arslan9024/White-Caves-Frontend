/**
 * BackendStatusBanner.styles — Compact Footer / Fixed Bottom-Right Status Pill (0px top-navbar CLS).
 */
import styled, { keyframes } from 'styled-components';
import { colors } from '../../../styles/theme/colors';
import type { BackendHealthStatus } from '../../../hooks/useBackendStatus';

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
`;

const STATUS_DOT_COLOR: Record<BackendHealthStatus, string> = {
  online: '#10B981',
  degraded: '#F59E0B',
  checking: '#F59E0B',
  offline: colors.red[500],
};

export const FooterStatusContainer = styled.div`
  position: fixed;
  bottom: 0.875rem;
  right: 1rem;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }
`;

export const BannerWrapper = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem;
  background: ${colors.background.primary};
  color: ${colors.slate[800]};
  border: 1px solid ${colors.borderLight};
  border-radius: 9999px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
  font-size: 0.75rem;
  line-height: 1.25;
`;

export const StatusDot = styled.span<{ $status?: BackendHealthStatus }>`
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $status = 'checking' }) => STATUS_DOT_COLOR[$status]};
  animation: ${({ $status }) => ($status === 'online' ? 'none' : pulse)} 1.5s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const BannerMessage = styled.button`
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  color: ${colors.slate[800]};
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

export const RetryButton = styled.button`
  border: 1px solid ${colors.borderLight};
  border-radius: 9999px;
  background: ${colors.background.secondary};
  color: ${colors.slate[700]};
  padding: 0.125rem 0.5rem;
  font-size: 0.6875rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    color: ${colors.red[500]};
    border-color: ${colors.red[500]};
  }
`;

export const DismissButton = styled.button`
  border: none;
  background: transparent;
  color: ${colors.slate[500]};
  font-size: 0.75rem;
  line-height: 1;
  cursor: pointer;
  padding: 0.125rem 0.25rem;

  &:hover {
    color: ${colors.red[500]};
  }
`;

export const StatusPopover = styled.div`
  width: 260px;
  padding: 0.625rem 0.75rem;
  background: ${colors.background.primary};
  border: 1px solid ${colors.borderLight};
  border-radius: 0.5rem;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
  font-size: 0.75rem;
  color: ${colors.slate[700]};
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;
