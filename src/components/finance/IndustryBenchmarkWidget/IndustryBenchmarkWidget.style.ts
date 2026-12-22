import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const BenchTable = styled.table`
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
  }
  tr:hover {
    background: var(--color-f8fafc, #f8fafc);
  }
`;
export const StatusBadge = styled.span<{ $status: string }>`
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${p => (p.$status === 'above' ? '#FEE2E2' : p.$status === 'below' ? '#DCFCE7' : '#FEF3C7')};
  color: ${p => (p.$status === 'above' ? '#991B1B' : p.$status === 'below' ? '#166534' : '#92400E')};
`;
