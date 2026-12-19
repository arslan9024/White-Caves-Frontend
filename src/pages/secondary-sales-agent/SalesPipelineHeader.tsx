/**
 * @file src/pages/secondary-sales-agent/SalesPipelineHeader.tsx
 * @description Floor 6 supervisor routing banner, business activity filter/selector, and deal creation trigger.
 * @compliance AEG-042 (< 350 lines), whitecaves-ui-library (lucide-react only, zero inline styles)
 */

import React, { FC, useState } from 'react';
import { Building2, Plus, ShieldCheck } from 'lucide-react';
import {
  BUSINESS_ACTIVITY_DESCRIPTIONS,
  BUSINESS_ACTIVITY_LABELS,
  FLOOR_6_SUPERVISORS,
} from '../../../shared/contracts/salesActivity.constants';
import type { SalesBusinessActivity } from '../../../shared/contracts/salesActivity.types';
import { routeBusinessActivityToSupervisor } from '../../domains/rbac/supervisorRouting.fp';
import type { CreateSecondarySaleDealPayload } from './secondarySales.service';

export type ActivityFilter = 'ALL' | SalesBusinessActivity;

interface SalesPipelineHeaderProps {
  activeActivityFilter: ActivityFilter;
  selectedActivity: SalesBusinessActivity;
  onFilterChange: (filter: ActivityFilter) => void;
  onCreateDeal: (payload: CreateSecondarySaleDealPayload) => Promise<void>;
}

export const SalesPipelineHeader: FC<SalesPipelineHeaderProps> = ({
  activeActivityFilter,
  selectedActivity,
  onFilterChange,
  onCreateDeal,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [salePriceAed, setSalePriceAed] = useState('2500000');
  const [newActivity, setNewActivity] = useState<SalesBusinessActivity>('SECONDARY_RESALE');
  const [submitting, setSubmitting] = useState(false);

  const supervisor =
    routeBusinessActivityToSupervisor(selectedActivity) ?? FLOOR_6_SUPERVISORS.SECONDARY_RESALE;
  const isBypassed = selectedActivity === 'OFF_PLAN_PRIMARY';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;
    setSubmitting(true);
    try {
      await onCreateDeal({
        title: title.trim(),
        location: location.trim(),
        salePriceAed: Number(salePriceAed) || 0,
        businessActivity: newActivity,
      });
      setTitle('');
      setLocation('');
      setShowCreateForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <header>
      <div className="ssp-header">
        <div className="ssp-title-group">
          <h1 className="ssp-title">
            <Building2 size={24} aria-hidden="true" />
            Secondary Sales Pipeline (Dubai)
          </h1>
          <p className="ssp-subtitle">
            Manage the 8-stage Buying &amp; Selling transaction workflow and 1–9 DLD Trustee Gate.
          </p>
        </div>

        <div className="ssp-header-controls">
          <div className="ssp-activity-tabs" role="group" aria-label="Business Activity Filter">
            <button
              type="button"
              className={`ssp-tab-btn ${activeActivityFilter === 'ALL' ? 'ssp-tab-btn--active' : ''}`}
              onClick={() => onFilterChange('ALL')}
            >
              All Activities
            </button>
            <button
              type="button"
              className={`ssp-tab-btn ${activeActivityFilter === 'SECONDARY_RESALE' ? 'ssp-tab-btn--active' : ''}`}
              onClick={() => onFilterChange('SECONDARY_RESALE')}
            >
              Secondary Resale
            </button>
            <button
              type="button"
              className={`ssp-tab-btn ${activeActivityFilter === 'OFF_PLAN_PRIMARY' ? 'ssp-tab-btn--active' : ''}`}
              onClick={() => onFilterChange('OFF_PLAN_PRIMARY')}
            >
              Off-Plan Primary
            </button>
          </div>

          <button
            type="button"
            className="ssp-btn ssp-btn--primary"
            onClick={() => setShowCreateForm(prev => !prev)}
          >
            <Plus size={14} aria-hidden="true" />
            New Deal
          </button>
        </div>
      </div>

      <section
        className={`ssp-supervisor-banner ${isBypassed ? 'ssp-supervisor-banner--bypass' : ''}`}
        data-testid="floor6-supervisor-banner"
        aria-label="Floor 6 Supervisor Routing"
      >
        <div className="ssp-supervisor-meta">
          <ShieldCheck size={20} aria-hidden="true" />
          <div>
            <div className="ssp-supervisor-title">
              {isBypassed
                ? `${supervisor.supervisorName} · ${supervisor.supervisorCode} · Floor ${supervisor.floor} — Developer SPA & Oqood, Trustee Gate Bypassed`
                : `${supervisor.supervisorName} · ${supervisor.supervisorCode} · Floor ${supervisor.floor}`}
            </div>
            <div className="ssp-supervisor-desc">
              {BUSINESS_ACTIVITY_LABELS[selectedActivity]} —{' '}
              {BUSINESS_ACTIVITY_DESCRIPTIONS[selectedActivity]}
            </div>
          </div>
        </div>
        <span className={`ssp-badge ${isBypassed ? 'ssp-badge--info' : 'ssp-badge--passed'}`}>
          {supervisor.registrationTrack}
        </span>
      </section>

      {showCreateForm && (
        <form className="ssp-create-form" onSubmit={handleSubmit} data-testid="create-deal-form">
          <div className="ssp-field">
            <label className="ssp-label" htmlFor="new-deal-title">
              Property / Deal Title
            </label>
            <input
              id="new-deal-title"
              className="ssp-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Palm Jumeirah Villa 12"
              required
            />
          </div>
          <div className="ssp-field">
            <label className="ssp-label" htmlFor="new-deal-location">
              Location
            </label>
            <input
              id="new-deal-location"
              className="ssp-input"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="Dubai Marina"
              required
            />
          </div>
          <div className="ssp-field">
            <label className="ssp-label" htmlFor="new-deal-price">
              Sale Price (AED)
            </label>
            <input
              id="new-deal-price"
              type="number"
              className="ssp-input"
              value={salePriceAed}
              onChange={e => setSalePriceAed(e.target.value)}
              min={1}
              required
            />
          </div>
          <div className="ssp-field">
            <label className="ssp-label" htmlFor="new-deal-activity">
              Business Activity
            </label>
            <select
              id="new-deal-activity"
              className="ssp-input"
              value={newActivity}
              onChange={e => setNewActivity(e.target.value as SalesBusinessActivity)}
            >
              <option value="SECONDARY_RESALE">Secondary Resale (Victoria Sterling)</option>
              <option value="OFF_PLAN_PRIMARY">Off-Plan Primary (Claire Sinclair)</option>
            </select>
          </div>
          <div className="ssp-field">
            <span className="ssp-label">Action</span>
            <button type="submit" className="ssp-btn ssp-btn--primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Deal'}
            </button>
          </div>
        </form>
      )}
    </header>
  );
};
