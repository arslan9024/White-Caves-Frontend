import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const ActionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
export const ActionCard = styled.div`
  background: var(--color-f8fafc, #f8fafc);
  border: 1px solid var(--color-e2e8f0, #e2e8f0);
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }
  .label {
    font-weight: 700;
    color: var(--color-1e293b, #1e293b);
    margin-top: 12px;
    font-size: 0.95rem;
  }
  .count {
    font-size: 0.8rem;
    color: var(--color-64748b, #64748b);
    margin-top: 4px;
  }
`;
export const Badge = styled.span`
  background: var(--accent-red, #ef4444);
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.7rem;
  font-weight: 700;
  position: absolute;
  top: -4px;
  right: -4px;
`;
