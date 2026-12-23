import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { colors, spacing, borderRadius, typography, media } from '@/design-tokens';
import { MobileViewingCard, Viewing } from '../../components/owner/tabs/MobileViewingCard';
import { FilterSelect } from '../../components/owner/tabs/TabStylesComponents';
import PageMeta from '../../components/seo/PageMeta';
import { TaskActionBar } from '../../components/common/UnsavedChangesModal';
import { Calendar, Clock, X } from 'lucide-react';
import {
  EmptyEmoji,
  ModalOverlay,
  ModalCard,
  ModalHeader,
  ModalTitleGroup,
  ModalTitle,
  ModalCloseButton,
  ModalMetaText,
  ModalLabel,
  ModalDateInput,
} from './ViewingsPage.styles';

interface DubaiAreaOption {
  id: string;
  name: string;
}

const MOCK_VIEWINGS: Viewing[] = [
  {
    id: 'v-1',
    leadName: 'Amna Al Suwaidi',
    propertyName: 'Signature Villa, Palm Jumeirah',
    scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    status: 'Pending',
  },
  {
    id: 'v-2',
    leadName: 'Michael Schumacher',
    propertyName: 'Emirates Hills Mansion Sector E',
    scheduledAt: new Date(Date.now() + 172800000).toISOString(),
    status: 'Confirmed',
  },
];

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: ${spacing[6]};
  font-family: 'Inter', sans-serif;
  color: ${colors.text.primary};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${spacing[6]};

  ${media.sm} {
    flex-direction: column;
    align-items: flex-start;
    gap: ${spacing[3]};
  }
`;

const Title = styled.h1`
  margin: 0;
  ${typography.presets.heading1};
  color: ${colors.primary[500]};
`;

const FilterContainer = styled.div`
  display: flex;
  gap: ${spacing[3]};
  align-items: center;
  width: 100%;
  max-width: 320px;
`;

const Grid = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${spacing[3]};
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${spacing[8]};
  background: ${colors.background.surface};
  border-radius: ${borderRadius.lg};
  border: 1px dashed ${colors.border.default};
  color: ${colors.text.secondary};
`;

export const ViewingsPage: React.FC = () => {
  const [viewings, setViewings] = useState<Viewing[]>(MOCK_VIEWINGS);
  const [filter, setFilter] = useState<string>('all');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [dubaiAreas, setDubaiAreas] = useState<DubaiAreaOption[]>([]);
  const [reschedulingViewingId, setReschedulingViewingId] = useState<string | null>(null);
  const [selectedDateTime, setSelectedDateTime] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetch('/api/dubai-areas')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (active && data && Array.isArray(data.areas)) {
          setDubaiAreas(data.areas);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('status', filter);
    if (areaFilter !== 'all') params.set('dubaiAreaId', areaFilter);
    const qs = params.toString();

    fetch(`/api/viewings${qs ? `?${qs}` : ''}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (active && data && Array.isArray(data.viewings)) {
          setViewings(data.viewings);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [filter, areaFilter]);

  const handleConfirm = (id: string) => {
    setViewings(prev => prev.map(v => (v.id === id ? { ...v, status: 'Confirmed' } : v)));
    void fetch(`/api/viewings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'confirmed' }),
    }).catch(() => undefined);
  };

  const handleReschedule = (id: string) => {
    const target = viewings.find(v => v.id === id);
    if (target) {
      setReschedulingViewingId(id);
      const d = new Date(target.scheduledAt);
      const isoLocal = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setSelectedDateTime(isoLocal);
    }
  };

  const handleSaveReschedule = () => {
    if (!reschedulingViewingId || !selectedDateTime) return;
    setViewings(prev =>
      prev.map(v =>
        v.id === reschedulingViewingId
          ? { ...v, scheduledAt: new Date(selectedDateTime).toISOString(), status: 'Pending' }
          : v
      )
    );
    setReschedulingViewingId(null);
    setSelectedDateTime('');
  };

  const handleCancelReschedule = () => {
    setReschedulingViewingId(null);
    setSelectedDateTime('');
  };

  const activeViewing = viewings.find(v => v.id === reschedulingViewingId);

  const filteredViewings = viewings.filter(v => {
    if (filter === 'all') return true;
    return v.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <PageContainer>
      <PageMeta
        title="Manage Property Viewings"
        description="Review, confirm, or reschedule client property viewings in real time."
        canonicalPath="/crm/viewings"
      />

      <Header>
        <Title>📅 Client Viewings</Title>
        <FilterContainer>
          <FilterSelect
            aria-label="Filter viewings by status"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={{ width: '100%' }}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
          </FilterSelect>
          <FilterSelect
            aria-label="Filter viewings by Dubai area"
            value={areaFilter}
            onChange={e => setAreaFilter(e.target.value)}
            style={{ width: '100%' }}
          >
            <option value="all">All Dubai Areas</option>
            {dubaiAreas.map(area => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </FilterSelect>
        </FilterContainer>
      </Header>

      {filteredViewings.length === 0 ? (
        <EmptyState role="status">
          <EmptyEmoji>📅</EmptyEmoji>
          <p>No viewings found for status "{filter}"</p>
        </EmptyState>
      ) : (
        <Grid role="list" aria-label="Scheduled viewings list">
          {filteredViewings.map(viewing => (
            <div key={viewing.id} role="listitem">
              <MobileViewingCard
                viewing={viewing}
                onConfirm={handleConfirm}
                onReschedule={handleReschedule}
              />
            </div>
          ))}
        </Grid>
      )}

      {reschedulingViewingId && activeViewing && (
        <ModalOverlay role="dialog" aria-modal="true" aria-labelledby="reschedule-viewing-title">
          <ModalCard>
            <ModalHeader>
              <ModalTitleGroup>
                <Calendar size={20} color="#EF4444" />
                <ModalTitle id="reschedule-viewing-title">Reschedule Viewing</ModalTitle>
              </ModalTitleGroup>
              <ModalCloseButton type="button" onClick={handleCancelReschedule}>
                <X size={18} />
              </ModalCloseButton>
            </ModalHeader>

            <div>
              <ModalMetaText>
                Client: <strong>{activeViewing.leadName}</strong>
              </ModalMetaText>
              <ModalMetaText>
                Property: <strong>{activeViewing.propertyName}</strong>
              </ModalMetaText>
            </div>

            <div>
              <ModalLabel>Select New Date & Time</ModalLabel>
              <ModalDateInput
                type="datetime-local"
                data-testid="reschedule-datetime-input"
                value={selectedDateTime}
                onChange={e => setSelectedDateTime(e.target.value)}
              />
            </div>

            <TaskActionBar
              isDirty={Boolean(selectedDateTime)}
              onSave={handleSaveReschedule}
              onCancel={handleCancelReschedule}
              saveLabel="Confirm Reschedule"
              cancelLabel="Cancel"
              saveTestId="confirm-reschedule-btn"
            />
          </ModalCard>
        </ModalOverlay>
      )}
    </PageContainer>
  );
};

export default ViewingsPage;
