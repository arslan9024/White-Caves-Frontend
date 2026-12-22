import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const InvoiceBox = styled.div`
  border: 2px solid var(--color-1e293b, #1e293b);
  border-radius: 8px;
  padding: 24px;
  margin-top: 1rem;
`;
export const InvoiceTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
  th,
  td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-e2e8f0, #e2e8f0);
    font-size: 0.85rem;
  }
  th {
    background: var(--color-f8fafc, #f8fafc);
    font-weight: 700;
  }
  td.amount {
    text-align: right;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
`;
export const TotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 0.9rem;
  &.grand {
    font-weight: 800;
    font-size: 1.1rem;
    color: var(--color-1e293b, #1e293b);
    border-top: 2px solid var(--color-1e293b, #1e293b);
    margin-top: 4px;
    padding-top: 12px;
  }
`;
