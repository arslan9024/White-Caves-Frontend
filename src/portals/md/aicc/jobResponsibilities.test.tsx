import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ZoeCooProfileCard } from './ZoeCooProfileCard';
import { DirectorResponsibilitiesPanel } from './DirectorResponsibilitiesPanel';
import { AssistantManagerResponsibilitiesCard } from './AssistantManagerResponsibilitiesCard';
import { SANCTUM_EXECUTIVE_COO } from './sanctum-data/executive.data';
import {
  DIRECTOR_JOB_RESPONSIBILITIES,
  MANAGER_JOB_RESPONSIBILITIES,
  ASSISTANT_MANAGER_JOB_RESPONSIBILITIES,
  getManagerJobResponsibilities,
  getAssistantManagerJobResponsibilities,
  SUPERVISOR_JOB_RESPONSIBILITIES,
  getSupervisorJobResponsibilities,
  getSupervisorsForAssistantManager,
} from './sanctum-data/jobResponsibilities.data';
import { SupervisorResponsibilitiesCard } from './SupervisorResponsibilitiesCard';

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

  it('defines all 1,296 Assistant Managers (AMGR-01-1-01..AMGR-12-9-12) and renders AssistantManagerResponsibilitiesCard', () => {
    const entries = Object.values(ASSISTANT_MANAGER_JOB_RESPONSIBILITIES);
    expect(entries).toHaveLength(1296);

    const sample = getAssistantManagerJobResponsibilities('AMGR-05-2-01');
    expect(sample).toBeDefined();
    expect(sample?.assistantManagerName).toBe('AI Amina Leasing');
    expect(sample?.mgrCode).toBe('MGR-05-2');

    render(<AssistantManagerResponsibilitiesCard amgrCode="AMGR-05-2-01" />);
    expect(screen.getByTestId('am-responsibilities-AMGR-05-2-01')).toBeTruthy();
    expect(screen.getAllByText(/AI Amina Leasing/i).length).toBeGreaterThan(0);
  });

  it('defines all 11,664 Supervisors (SUP-01-1-01-1..SUP-12-9-12-9) and renders SupervisorResponsibilitiesCard', () => {
    const entries = Object.values(SUPERVISOR_JOB_RESPONSIBILITIES);
    expect(entries).toHaveLength(11664);

    const namedExpectations: Array<[string, string]> = [
      ['SUP-02-6-01-1', 'AI Diana'],
      ['SUP-05-2-01-1', 'AI Daisy'],
      ['SUP-06-1-01-1', 'AI Mary'],
      ['SUP-08-1-01-1', 'AI Linda'],
      ['SUP-11-1-01-1', 'AI Henry'],
      ['SUP-12-1-01-1', 'AI Mary Wilkes'],
    ];

    for (const [code, expectedName] of namedExpectations) {
      const sup = getSupervisorJobResponsibilities(code);
      expect(sup).toBeDefined();
      expect(sup?.supervisorName).toBe(expectedName);
    }

    const lastSup = getSupervisorJobResponsibilities('SUP-12-9-12-9');
    expect(lastSup).toBeDefined();
    expect(lastSup?.amgrCode).toBe('AMGR-12-9-12');
    expect(getSupervisorsForAssistantManager('DEPT-05', 2, 1)).toHaveLength(9);

    render(<SupervisorResponsibilitiesCard supCode="SUP-05-2-01-1" />);
    expect(screen.getByTestId('sup-responsibilities-SUP-05-2-01-1')).toBeTruthy();
    expect(screen.getAllByText(/AI Daisy/i).length).toBeGreaterThan(0);
  });
});
