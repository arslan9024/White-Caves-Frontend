import styled from 'styled-components';

export const EmptyEmoji = styled.p`
  font-size: 2rem;
  margin: 0 0 0.5rem;
`;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
`;

export const ModalCard = styled.div`
  width: 100%;
  max-width: 480px;
  background-color: #0f172a;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const ModalTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const ModalTitle = styled.h3`
  margin: 0;
  color: #ffffff;
  font-size: 1.125rem;
`;

export const ModalCloseButton = styled.button`
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
`;

export const ModalMetaText = styled.p`
  margin: 0;
  color: #94a3b8;
  font-size: 0.875rem;
  & + & {
    margin-top: 0.25rem;
  }
  strong {
    color: #ffffff;
  }
`;

export const ModalLabel = styled.label`
  display: block;
  color: #cbd5e1;
  font-size: 0.8125rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
`;

export const ModalDateInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: #ffffff;
  font-size: 0.9rem;
  box-sizing: border-box;
`;
