import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const AlertCard = styled.div<{ $severity: string }>`
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border-left: 4px solid
    ${p => (p.$severity === 'critical' ? '#EF4444' : p.$severity === 'warning' ? '#F59E0B' : '#3B82F6')};
  background: ${p => (p.$severity === 'critical' ? '#FEF2F2' : p.$severity === 'warning' ? '#FFFBEB' : '#EFF6FF')};
  .type {
    font-weight: 700;
    font-size: 0.9rem;
    color: var(--color-1e293b, #1e293b);
  }
  .message {
    font-size: 0.85rem;
    color: var(--color-64748b, #64748b);
    margin-top: 4px;
  }
`;
