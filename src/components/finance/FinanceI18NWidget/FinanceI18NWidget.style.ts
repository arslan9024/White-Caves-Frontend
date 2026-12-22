import styled from 'styled-components';
export { WidgetContainerCompact as WidgetContainer } from '../../shared/WidgetContainer.shared.style';
export const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 1.5rem;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;
export const MetricCard = styled.div`
  background: var(--color-f8fafc, #f8fafc);
  border: 1px solid var(--color-e2e8f0, #e2e8f0);
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  .value {
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--color-1e293b, #1e293b);
  }
  .label {
    font-size: 0.8rem;
    color: var(--color-64748b, #64748b);
    margin-top: 4px;
  }
`;
export const ModuleChip = styled.span`
  display: inline-block;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 0.8rem;
  font-weight: 600;
  margin: 4px;
  background: var(--color-eff6ff, #eff6ff);
  color: var(--color-1d4ed8, #1d4ed8);
  border: 1px solid var(--color-bfdbfe, #bfdbfe);
`;
