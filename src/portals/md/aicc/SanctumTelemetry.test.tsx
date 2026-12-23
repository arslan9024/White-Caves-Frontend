import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SovereignCouncilBar } from './SovereignCouncilBar';
import { MeshTopologyMatrix } from './MeshTopologyMatrix';
import { OpsTelemetryDock } from './OpsTelemetryDock';
import { SANCTUM_FALLBACK_TELEMETRY, buildMeshTopologyNodes } from './sanctumSelectors.fp';

describe('AICC-Sanctum Telemetry Sections', () => {
  it('renders 7 Executive Council nodes and OpsTelemetryDock', () => {
    render(
      <>
        <SovereignCouncilBar nodes={SANCTUM_FALLBACK_TELEMETRY.council} source="FALLBACK" />
        <OpsTelemetryDock ops={SANCTUM_FALLBACK_TELEMETRY.opsTelemetry} />
      </>
    );

    expect(screen.getByTestId('sovereign-council-bar')).toBeInTheDocument();
    expect(screen.getByText('Zoe (COO)')).toBeInTheDocument();
    expect(screen.getByText('Aegis-Sterling')).toBeInTheDocument();
    expect(screen.getByTestId('ops-telemetry-dock')).toBeInTheDocument();
    expect(screen.getByText('HEALTHY')).toBeInTheDocument();
  });

  it('builds 228 mesh nodes (108 Engineering + 120 Zoe) and filters by department', () => {
    expect(buildMeshTopologyNodes('ALL')).toHaveLength(228);
    expect(buildMeshTopologyNodes('DEPT-05')).toHaveLength(19);

    render(<MeshTopologyMatrix />);
    const select = screen.getByTestId('mesh-dept-filter') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'DEPT-05' } });
    expect(select.value).toBe('DEPT-05');
  });
});
