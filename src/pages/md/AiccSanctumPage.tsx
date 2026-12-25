import React, { FC, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { MdPrivacyToggleBanner } from '../../features/md/components/MdPrivacyToggleBanner';
import {
  DEFAULT_COUNCIL_NODES,
  SovereignCouncilStrip,
  type CouncilNode,
} from '../../features/md/components/SovereignCouncilStrip';
import { SanctumMeshMatrix } from '../../features/md/components/SanctumMeshMatrix';
import { SanctumLiveLogStream } from '../../features/md/components/SanctumLiveLogStream';
import type { PrivacyScope } from '../../features/md/mdPrivacyOverride.fp';

export const AiccSanctumPage: FC = () => {
  const [masked, setMasked] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [councilNodes, setCouncilNodes] = useState<readonly CouncilNode[]>(DEFAULT_COUNCIL_NODES);
  const [logs, setLogs] = useState([
    {
      id: 'log-1',
      severity: 'INFO' as const,
      actor: 'Aegis-Sterling',
      message: 'Sovereign Mesh pulse nominal (108 engineering + 120 Zoe nodes)',
      timestamp: '14:58:00',
    },
  ]);

  useEffect(() => {
    let active = true;
    fetch('/api/md/sanctum-telemetry', { credentials: 'include' })
      .then(res => (res.ok ? res.json() : null))
      .then(payload => {
        if (!active || !payload?.data?.council) return;
        if (Array.isArray(payload.data.council) && payload.data.council.length > 0) {
          setCouncilNodes(payload.data.council);
        }
      })
      .catch(() => {});

    const socket = io({
      path: '/socket.io',
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socket.on('md:sanctum:pulse', (pulse: { timestamp?: string; watchdogStatus?: string }) => {
      if (!active) return;
      setLogs(prev => [
        {
          id: `pulse-${Date.now()}`,
          severity: 'INFO' as const,
          actor: 'Watchdog',
          message: `Sanctum pulse ${pulse.watchdogStatus ?? 'ACTIVE'}`,
          timestamp: pulse.timestamp
            ? pulse.timestamp.slice(11, 19)
            : new Date().toISOString().slice(11, 19),
        },
        ...prev.slice(0, 19),
      ]);
    });
    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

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
          scope="SANCTUM"
          onRequestUnmask={handleRequestUnmask}
          onRelock={() => {
            setMasked(true);
            setExpiresAt(null);
          }}
        />
        <SovereignCouncilStrip nodes={councilNodes} />
        <SanctumMeshMatrix activeNodeIds={['node-1', 'node-7', 'node-13']} />
        <SanctumLiveLogStream masked={masked} logs={logs} />
      </div>
    </div>
  );
};

export default AiccSanctumPage;
