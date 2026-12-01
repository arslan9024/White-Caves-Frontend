import React, { useState } from 'react';
import { Floor13HubView } from './Floor13Hub/Floor13Hub.View';
import { BhaktiOrganogramView } from './BhaktiOrganogram/BhaktiOrganogram.View';
import { CampaignsHubView } from './Campaigns/CampaignsHub.View';
import { CoBrokingA2AHubView } from './CoBrokingA2A/CoBrokingA2AHub.View';
import { NinaDockView } from './Nina/NinaDock.View';

type HubTab = 'floor13' | 'organogram' | 'campaigns' | 'cobroking';

export const Sprint3CommandHubView: React.FC = () => {
  const [tab, setTab] = useState<HubTab>('floor13');

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="flex gap-2 p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {(
          [
            ['floor13', 'Floor 13 Hub'],
            ['organogram', '1-12-108 Organogram'],
            ['campaigns', 'Campaigns & XML'],
            ['cobroking', 'A2A Co-Broking (Kareem)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              tab === id
                ? 'bg-[var(--wc-red)] text-white'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'floor13' && <Floor13HubView />}
      {tab === 'organogram' && <BhaktiOrganogramView />}
      {tab === 'campaigns' && <CampaignsHubView />}
      {tab === 'cobroking' && <CoBrokingA2AHubView initialLeads={[]} />}

      <NinaDockView />
    </div>
  );
};

export default Sprint3CommandHubView;
