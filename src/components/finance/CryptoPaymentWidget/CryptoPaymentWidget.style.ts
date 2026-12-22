import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const CryptoTable = styled.table`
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
`;
export const CoinBadge = styled.span<{ $coin: string }>`
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${p => (p.$coin === 'BTC' ? '#FEF3C7' : p.$coin === 'ETH' ? '#EDE9FE' : '#DCFCE7')};
  color: ${p => (p.$coin === 'BTC' ? '#92400E' : p.$coin === 'ETH' ? '#5B21B6' : '#166534')};
`;
