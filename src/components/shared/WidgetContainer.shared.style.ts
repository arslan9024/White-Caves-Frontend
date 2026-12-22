import styled from 'styled-components';

export const WidgetContainer = styled.div<{ $isRtl: boolean }>`
  background: var(--white, #ffffff);
  border-radius: 12px;
  border: 1px solid var(--text-secondary, #e2e8f0);
  padding: 1.5rem;
  font-family: ${props => (props.$isRtl ? "'Tajawal', sans-serif" : "'Inter', sans-serif")};
  direction: ${props => (props.$isRtl ? 'rtl' : 'ltr')};
  text-align: ${props => (props.$isRtl ? 'right' : 'left')};
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
`;

export const WidgetContainerCompact = styled.div<{ $isRtl: boolean }>`
  background: var(--white, #ffffff);
  border-radius: 12px;
  border: 1px solid var(--text-secondary, #e2e8f0);
  padding: 1.5rem;
  font-family: ${p => (p.$isRtl ? "'Tajawal', sans-serif" : "'Inter', sans-serif")};
  direction: ${p => (p.$isRtl ? 'rtl' : 'ltr')};
  text-align: ${p => (p.$isRtl ? 'right' : 'left')};
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  h3 {
    margin: 0 0 0.25rem 0;
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--color-1e293b, #1e293b);
  }
  p {
    margin: 0 0 1.5rem 0;
    font-size: 0.85rem;
    color: var(--text-secondary, #64748b);
  }
`;
