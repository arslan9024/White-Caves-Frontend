import React, { FC, useEffect, useState } from 'react';
import { MdPrivacyToggleBanner } from '../../features/md/components/MdPrivacyToggleBanner';
import {
  DEFAULT_HUB_FLOORS,
  IsometricHubTower,
  type HubFloor,
} from '../../features/md/components/IsometricHubTower';
import { FloorDetailInspector } from '../../features/md/components/FloorDetailInspector';
import { SharedDagRegistryDrawer } from '../../features/md/components/SharedDagRegistryDrawer';
import type { PrivacyScope } from '../../features/md/mdPrivacyOverride.fp';

export const WhiteCavesHqPage: FC = () => {
  const [selectedFloor, setSelectedFloor] = useState<number>(13);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [masked, setMasked] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [floors, setFloors] = useState<readonly HubFloor[]>(DEFAULT_HUB_FLOORS);

  useEffect(() => {
    let active = true;
    fetch('/api/md/hub-overview', { credentials: 'include' })
      .then(res => (res.ok ? res.json() : null))
      .then(payload => {
        if (!active || !payload?.data?.floors) return;
        if (Array.isArray(payload.data.floors) && payload.data.floors.length > 0) {
          setFloors(payload.data.floors);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const activeFloor = floors.find(f => f.floorNumber === selectedFloor) ?? floors[0];

  const handleRequestUnmask = async (reason: string, scope: PrivacyScope) => {
    const res = await fetch('/api/md/privacy-override', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ reason, scope }),
    }).catch(() => null);
    if (res?.ok) {
      const payload = await res.json().catch(() => null);
      const exp = payload?.data?.expiresAt
        ? Date.parse(payload.data.expiresAt)
        : Date.now() + 15 * 60_000;
      setMasked(false);
      setExpiresAt(Number.isFinite(exp) ? exp : Date.now() + 15 * 60_000);
      return;
    }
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
              floors={floors}
              selectedFloor={selectedFloor}
              onSelectFloor={setSelectedFloor}
            />
          </div>
          <div className="lg:col-span-7">
            <FloorDetailInspector floor={activeFloor} onOpenRegistry={() => setDrawerOpen(true)} />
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
