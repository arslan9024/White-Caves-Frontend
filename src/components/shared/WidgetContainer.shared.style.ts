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

export const WidgetHeader = styled.div`
  margin-bottom: 1.5rem;
  border-bottom: 1px solid var(--color-f1f5f9, #f1f5f9);
  padding-bottom: 1rem;

  h3 {
    margin: 0 0 0.25rem 0;
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--color-1e293b, #1e293b);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  p {
    margin: 0;
    font-size: 0.85rem;
    color: var(--text-secondary, #64748b);
  }
`;

export const SectionTitle = styled.h4`
  margin: 0 0 1rem 0;
  font-size: 1rem;
  font-weight: 800;
  color: var(--color-1e293b, #1e293b);
  display: flex;
  align-items: center;
  gap: 8px;

  .icon {
    color: var(--color-ef4444, #ef4444);
  }
`;

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
`;
