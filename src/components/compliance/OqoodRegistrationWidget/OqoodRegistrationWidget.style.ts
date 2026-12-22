import styled from 'styled-components';

export { WidgetContainer } from '../../shared/WidgetContainer.shared.style';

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
    color: var(--accent-purple, #7c3aed);
  }
`;

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--color-334155, #334155);
  }

  input,
  select {
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid var(--text-secondary, #cbd5e1);
    font-size: 0.9rem;
    color: var(--color-1e293b, #1e293b);
    background: var(--color-f8fafc, #f8fafc);
    transition: all 0.2s;

    &:focus {
      outline: none;
      border-color: var(--accent-purple, #7c3aed);
      box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
      background: var(--white, #ffffff);
    }
  }
`;

export const FinancialSummary = styled.div`
  background: var(--color-f8fafc, #f8fafc);
  border: 1px solid var(--text-secondary, #e2e8f0);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
    border-bottom: 1px dashed var(--text-secondary, #cbd5e1);

    &:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .label {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-475569, #475569);
    }

    .value {
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--color-1e293b, #1e293b);
    }

    &.total {
      margin-top: 0.5rem;
      padding-top: 1rem;
      border-top: 2px solid var(--text-secondary, #e2e8f0);
      border-bottom: none;

      .label {
        font-size: 1rem;
        color: var(--color-1e293b, #1e293b);
      }

      .value {
        font-size: 1.25rem;
        color: var(--accent-purple, #7c3aed);
      }
    }
  }
`;

export const ActionButton = styled.button<{ $disabled: boolean }>`
  width: 100%;
  background: ${props => (props.$disabled ? 'var(--text-secondary, #94A3B8)' : 'var(--accent-purple, #7C3AED)')};
  color: var(--white, #ffffff);
  border: none;
  border-radius: 8px;
  padding: 14px;
  font-size: 1rem;
  font-weight: 800;
  cursor: ${props => (props.$disabled ? 'not-allowed' : 'pointer')};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: var(--color-5b21b6, #5b21b6);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.2);
  }

  .spinner {
    animation: spin 1s linear infinite;
  }
`;

export const SuccessCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12px;
  background: var(--color-ecfdf5, #ecfdf5);
  border: 1px solid var(--color-a7f3d0, #a7f3d0);
  border-radius: 12px;
  padding: 2rem;
  margin-top: 1.5rem;
  animation: scaleIn 0.3s ease-out;

  .icon {
    color: var(--color-10b981, #10b981);
  }

  h4 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--color-065f46, #065f46);
  }

  p {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--color-047857, #047857);
    background: rgba(16, 185, 129, 0.1);
    padding: 8px 16px;
    border-radius: 6px;
  }

  @keyframes scaleIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
`;
