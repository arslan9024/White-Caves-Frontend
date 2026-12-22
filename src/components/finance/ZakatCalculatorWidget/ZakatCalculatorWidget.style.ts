import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const InputGroup = styled.div`
  margin-bottom: 1.5rem;
  label {
    display: block;
    font-weight: 600;
    color: var(--color-334155, #334155);
    margin-bottom: 8px;
    font-size: 0.9rem;
  }
  input {
    width: 100%;
    padding: 12px;
    border: 1px solid var(--color-e2e8f0, #e2e8f0);
    border-radius: 8px;
    font-size: 1rem;
    &:focus {
      outline: none;
      border-color: var(--color-3b82f6, #3b82f6);
    }
  }
`;
export const ResultCard = styled.div<{ $highlight: boolean }>`
  background: ${p => (p.$highlight ? 'var(--color-f0fdf4, #F0FDF4)' : 'var(--color-f8fafc, #F8FAFC)')};
  border: 1px solid
    ${p => (p.$highlight ? 'var(--color-bbf7d0, #BBF7D0)' : 'var(--color-e2e8f0, #E2E8F0)')};
  border-radius: 8px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  .label {
    font-weight: 600;
    color: var(--color-334155, #334155);
    font-size: 0.9rem;
  }
  .value {
    font-weight: 800;
    font-size: 1.2rem;
    color: ${p => (p.$highlight ? 'var(--color-166534, #166534)' : 'var(--color-1e293b, #1E293B)')};
  }
`;
