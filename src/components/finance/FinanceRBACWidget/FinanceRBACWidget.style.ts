import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const MatrixTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  th,
  td {
    padding: 12px;
    text-align: center;
    border-bottom: 1px solid var(--color-e2e8f0, #e2e8f0);
    font-size: 0.85rem;
  }
  th {
    background: var(--color-f8fafc, #f8fafc);
    font-weight: 700;
    color: var(--color-334155, #334155);
  }
  td:first-child {
    text-align: left;
    font-weight: 600;
    color: var(--color-334155, #334155);
  }
  tr:hover {
    background: var(--color-f8fafc, #f8fafc);
  }
`;
export const Badge = styled.span<{ $granted: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${p => (p.$granted ? 'var(--color-dcfce7, #DCFCE7)' : 'var(--color-fee2e2, #FEE2E2)')};
  color: ${p => (p.$granted ? 'var(--color-166534, #166534)' : 'var(--color-991b1b, #991B1B)')};
`;
