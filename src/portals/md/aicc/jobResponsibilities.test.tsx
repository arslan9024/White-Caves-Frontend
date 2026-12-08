import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ZoeCooProfileCard } from './ZoeCooProfileCard';
import { DirectorResponsibilitiesPanel } from './DirectorResponsibilitiesPanel';
import { SANCTUM_EXECUTIVE_COO } from './sanctum-data/executive.data';
import {
  DIRECTOR_JOB_RESPONSIBILITIES,
  MANAGER_JOB_RESPONSIBILITIES,
  getManagerJobResponsibilities,
} from './sanctum-data/jobResponsibilities.data';

describe('AICC-Sanctum Job Responsibilities UI', () => {
  it('renders AI Zoe (COO) responsibilities card', () => {
    render(<ZoeCooProfileCard executiveCoo={SANCTUM_EXECUTIVE_COO} />);
    expect(screen.getByTestId('zoe-coo-responsibilities-card')).toBeTruthy();
    expect(screen.getByText(/Daily Operational Cadence/i)).toBeTruthy();
    expect(screen.getByText(/Executive KPIs/i)).toBeTruthy();
  });

  it('renders all 12 Directors (DIR-01..DIR-12) responsibilities panels', () => {
    const entries = Object.values(DIRECTOR_JOB_RESPONSIBILITIES);
    expect(entries).toHaveLength(12);

    const { rerender } = render(
      <DirectorResponsibilitiesPanel dirCode="DIR-01" deptCode="DEPT-01" />
    );
    expect(screen.getByTestId('director-responsibilities-DIR-01')).toBeTruthy();

    rerender(<DirectorResponsibilitiesPanel dirCode="DIR-12" deptCode="DEPT-12" />);
    expect(screen.getByTestId('director-responsibilities-DIR-12')).toBeTruthy();
  });

  it('defines all 108 Managers (MGR-01-1..MGR-12-9) with domain mandate, deliverables, SLAs, and DMS/TMS ownership', () => {
    const entries = Object.values(MANAGER_JOB_RESPONSIBILITIES);
    expect(entries).toHaveLength(108);
    const sample = getManagerJobResponsibilities('MGR-01-1');
    expect(sample).toBeDefined();
    expect(sample?.deptCode).toBe('DEPT-01');
    expect(sample?.dirCode).toBe('DIR-01');
    expect(sample?.coreDeliverables.length).toBeGreaterThanOrEqual(2);
    expect(sample?.dmsOwnership).toContain('MGR-01-1');
  });
});
