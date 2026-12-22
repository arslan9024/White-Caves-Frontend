import styled from 'styled-components';

export { WidgetContainer } from '../../shared/WidgetContainer.shared.style';

export const WidgetHeader = styled.div`
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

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

export const AlertBanner = styled.div<{ $type: 'warning' | 'danger' | 'info' }>`
  background: ${props => (props.$type === 'warning' ? 'var(--color-fffbeb, #FFFBEB)' : props.$type === 'danger' ? 'var(--color-fef2f2, #FEF2F2)' : 'var(--color-eff6ff, #EFF6FF)')};
  border-left: 4px solid
    ${props => (props.$type === 'warning' ? 'var(--color-f59e0b, #F59E0B)' : props.$type === 'danger' ? 'var(--color-ef4444, #EF4444)' : 'var(--color-3b82f6, #3B82F6)')};
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 0.9rem;
  color: ${props => (props.$type === 'warning' ? 'var(--color-b45309, #B45309)' : props.$type === 'danger' ? 'var(--color-b91c1c, #B91C1C)' : 'var(--color-1d4ed8, #1D4ED8)')};

  svg {
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

export const InfoCardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

export const InfoCard = styled.div`
  background: var(--color-f8fafc, #f8fafc);
  border: 1px solid var(--color-e2e8f0, #e2e8f0);
  padding: 1rem;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  .label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--color-64748b, #64748b);
    text-transform: uppercase;
  }

  .value {
    font-size: 1.1rem;
    font-weight: 800;
    color: var(--color-1e293b, #1e293b);

    &.mono {
      font-family: monospace;
      color: var(--accent-gold, #d4af37);
    }
  }
`;

export const PhaseContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

export const PhaseCard = styled.div<{ $active: boolean; $past: boolean }>`
  background: ${props => (props.$active ? 'var(--color-eff6ff, #EFF6FF)' : props.$past ? 'var(--color-f8fafc, #F8FAFC)' : 'var(--white, #FFFFFF)')};
  border: 1px solid
    ${props => (props.$active ? 'var(--color-bfdbfe, #BFDBFE)' : 'var(--color-e2e8f0, #E2E8F0)')};
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 12px;
  opacity: ${props => (props.$past ? 0.6 : 1)};

  .icon {
    color: ${props => (props.$active ? 'var(--color-3b82f6, #3B82F6)' : props.$past ? 'var(--color-10b981, #10B981)' : 'var(--color-94a3b8, #94A3B8)')};
  }

  .text {
    font-weight: 600;
    color: ${props => (props.$active ? 'var(--color-1e3a8a, #1E3A8A)' : 'var(--color-475569, #475569)')};
  }
`;

export const ActionsContainer = styled.div`
  display: flex;
  justify-content: flex-end;
`;

export const ActionButton = styled.button`
  background: var(--accent-gold, #d4af37);
  color: var(--white, #ffffff);
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;

  &:hover {
    background: var(--color-b8962e, #b8962e);
  }
`;
