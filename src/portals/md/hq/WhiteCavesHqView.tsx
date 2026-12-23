import React from 'react';
import { useWhiteCavesHq } from './useWhiteCavesHq';
import { HubExecutiveHeader } from './HubExecutiveHeader';
import { FloorElevationRail } from './FloorElevationRail';
import { FloorDirectorStage } from './FloorDirectorStage';
import { SharedRegistryDrawer } from './SharedRegistryDrawer';

export const WhiteCavesHqView: React.FC = () => {
  const {
    overview,
    dataSource,
    floors,
    selectedFloor,
    selectedFloorNumber,
    setSelectedFloorNumber,
    activeRegistryTab,
    setActiveRegistryTab,
    revealSensitive,
    setRevealSensitive,
    registryRows,
  } = useWhiteCavesHq();

  return (
    <div
      data-testid="white-caves-hq-view"
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 md:p-6 space-y-5"
    >
      <HubExecutiveHeader kpis={overview.kpis} dataSource={dataSource} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4">
          <FloorElevationRail
            floors={floors}
            selectedFloorNumber={selectedFloorNumber}
            onSelectFloor={setSelectedFloorNumber}
          />
        </div>
        <div className="lg:col-span-8">
          <FloorDirectorStage floor={selectedFloor} />
        </div>
      </div>

      <SharedRegistryDrawer
        activeTab={activeRegistryTab}
        onSelectTab={setActiveRegistryTab}
        counts={overview.registries}
        rows={registryRows}
        revealSensitive={revealSensitive}
        onToggleReveal={() => setRevealSensitive(prev => !prev)}
      />
    </div>
  );
};
