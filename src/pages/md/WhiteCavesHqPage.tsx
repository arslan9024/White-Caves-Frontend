import React, { FC, useState } from 'react';
import { MdPrivacyToggleBanner } from '../../features/md/components/MdPrivacyToggleBanner';
import {
  DEFAULT_HUB_FLOORS,
  IsometricHubTower,
} from '../../features/md/components/IsometricHubTower';
import { FloorDetailInspector } from '../../features/md/components/FloorDetailInspector';
import { SharedDagRegistryDrawer } from '../../features/md/components/SharedDagRegistryDrawer';
import type { PrivacyScope } from '../../features/md/mdPrivacyOverride.fp';

export const WhiteCavesHqPage: FC = () => {
  const [selectedFloor, setSelectedFloor] = useState<number>(13);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [masked, setMasked] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const activeFloor =
    DEFAULT_HUB_FLOORS.find(f => f.floorNumber === selectedFloor) ?? DEFAULT_HUB_FLOORS[0];

  const handleRequestUnmask = async (_reason: string, _scope: PrivacyScope) => {
    setMasked(false);
    setExpiresAt(Date.now() + 15 * 60_000);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900 dark:bg-slate-950 dark:text-white sm:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <MdPrivacyToggleBanner
          masked={masked}
          expiresAt={expiresAt}
          scope="HUB"
          onRequestUnmask={handleRequestUnmask}
          onRelock={() => {
            setMasked(true);
            setExpiresAt(null);
          }}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <IsometricHubTower
              floors={DEFAULT_HUB_FLOORS}
              selectedFloor={selectedFloor}
              onSelectFloor={setSelectedFloor}
            />
          </div>
          <div className="lg:col-span-7">
            <FloorDetailInspector
              floor={activeFloor}
              onOpenRegistry={() => setDrawerOpen(true)}
            />
          </div>
        </div>
      </div>

      <SharedDagRegistryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        counts={{
          departments: 12,
          roles: 108,
          employees: 142,
          properties: 312,
          stakeholders: 84,
          leads: 640,
          deals: 38,
        }}
      />
    </div>
  );
};

export default WhiteCavesHqPage;
