/**
 * MargaretPlansHub.style.ts
 * Styled-Components for Margaret Strategic Planning Hub
 * Accent Color: #F59E0B (Amber Gold) | #EF4444 (White Caves Red)
 */

import styled from 'styled-components';

export {
  Container,
  Title,
  Subtitle,
  ControlsRow,
  CategoryPills,
  DocCardTitle,
  DocCardSummary,
  DocSubItemsList,
  ViewerSubItemsNav,
  DocCardFooter,
} from '../../shared/CrmHub.style';

export * from './MargaretPlansViewer.style';

export const HeaderBanner = styled.div`
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.12) 0%, rgba(30, 41, 59, 0.5) 100%);
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 16px;
  padding: 1.75rem;
  margin-bottom: 1.75rem;
`;

export const Badge = styled.div`
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.4);
  margin-bottom: 0.75rem;
`;

export const SearchInput = styled.input`
  flex: 1;
  min-width: 280px;
  padding: 0.75rem 1rem;
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  color: var(--white, #ffffff);
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #f59e0b;
  }
`;

export const CategoryPill = styled.button<{ $active: boolean }>`
  padding: 0.5rem 1rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  border: 1px solid ${p => (p.$active ? '#f59e0b' : 'rgba(255, 255, 255, 0.1)')};
  background: ${p => (p.$active ? '#f59e0b' : 'rgba(30, 41, 59, 0.6)')};
  color: ${p => (p.$active ? '#0f172a' : '#ffffff')};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${p => (p.$active ? '#d97706' : 'rgba(245, 158, 11, 0.15)')};
  }
`;

export const DocsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.25rem;
`;

export const DocCard = styled.div`
  background: rgba(30, 41, 59, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  &:hover {
    transform: translateY(-2px);
    border-color: #f59e0b;
    box-shadow: 0 8px 24px rgba(245, 158, 11, 0.15);
  }
`;

export const DocCodeBadge = styled.span`
  font-size: 0.7rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
  margin-bottom: 0.5rem;
  display: inline-block;
`;

export const DocSubItemChip = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  padding: 0.3rem 0.6rem;
  color: var(--text-secondary, #cbd5e1);

  span.dot {
    color: #f59e0b;
    font-weight: 900;
  }
`;

export const ViewerSubItemPill = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #0f172a;
  text-decoration: none;
  transition: all 0.2s;

  &:hover {
    background: #f59e0b;
    color: #0f172a;
    border-color: #f59e0b;
  }
`;
