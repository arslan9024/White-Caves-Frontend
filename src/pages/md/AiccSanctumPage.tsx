import React, { FC, useState } from 'react';
import { MdPrivacyToggleBanner } from '../../features/md/components/MdPrivacyToggleBanner';
import {
  DEFAULT_COUNCIL_NODES,
  SovereignCouncilStrip,
} from '../../features/md/components/SovereignCouncilStrip';
import { SanctumMeshMatrix } from '../../features/md/components/SanctumMeshMatrix';
import { SanctumLiveLogStream } from '../../features/md/components/SanctumLiveLogStream';
import type { PrivacyScope } from '../../features/md/mdPrivacyOverride.fp';

export const AiccSanctumPage: FC = () => {
  const [masked, setMasked] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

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
          scope="SANCTUM"
          onRequestUnmask={handleRequestUnmask}
          onRelock={() => {
            setMasked(true);
            setExpiresAt(null);
          }}
        />
        <SovereignCouncilStrip nodes={DEFAULT_COUNCIL_NODES} />
        <SanctumMeshMatrix activeNodeIds={['node-1', 'node-7', 'node-13']} />
        <SanctumLiveLogStream
          masked={masked}
          logs={[
            {
              id: 'log-1',
              severity: 'INFO',
              actor: 'Aegis-Sterling',
              message: 'Sovereign Mesh pulse nominal (108 engineering + 120 Zoe nodes)',
              timestamp: '14:58:00',
            },
          ]}
        />
      </div>
    </div>
  );
};

export default AiccSanctumPage;
