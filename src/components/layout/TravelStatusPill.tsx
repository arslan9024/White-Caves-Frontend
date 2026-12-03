import React, { useCallback, useEffect, useState } from 'react';
import { Pause, Play, Radio, Wifi, WifiOff } from 'lucide-react';
import { Config } from '../../config/constants';

interface HealthSnapshot {
  status?: string;
  linda?: { status?: string; connectedSims?: number; totalSims?: number };
  campaignQueue?: { activeCount?: number; masterCampaignPaused?: boolean };
}

export const TravelStatusPill: React.FC = () => {
  const [online, setOnline] = useState<boolean>(true);
  const [lindaStatus, setLindaStatus] = useState<string>('CHECKING');
  const [paused, setPaused] = useState<boolean>(false);
  const [toggling, setToggling] = useState<boolean>(false);

  const apiBase = (Config.API_URL || '/api').replace(/\/+$/, '');

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/aegis/health`, { credentials: 'include' });
      if (!res.ok) {
        setOnline(false);
        return;
      }
      const data = (await res.json()) as HealthSnapshot;
      setOnline(true);
      setLindaStatus(data.linda?.status || 'DISCONNECTED');
      if (typeof data.campaignQueue?.masterCampaignPaused === 'boolean') {
        setPaused(data.campaignQueue.masterCampaignPaused);
      }
    } catch {
      setOnline(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void fetchHealth();
    const timer = window.setInterval(() => void fetchHealth(), 30000);
    return () => window.clearInterval(timer);
  }, [fetchHealth]);

  const handleTogglePause = async () => {
    if (toggling) return;
    setToggling(true);
    try {
      const nextPaused = !paused;
      const res = await fetch(`${apiBase}/linda/campaigns/master-pause`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paused: nextPaused }),
      });
      if (res.ok) {
        setPaused(nextPaused);
      }
    } catch {
      // Non-blocking; next health poll will reconcile
    } finally {
      setToggling(false);
    }
  };

  const lindaReady = lindaStatus === 'CONNECTED';
  const lindaLabel = lindaReady ? 'Ready' : lindaStatus === 'QR_REQUIRED' ? 'QR' : 'Offline';

  return (
    <div
      data-testid="travel-status-pill"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '4px 10px',
        borderRadius: '9999px',
        backgroundColor: '#0F172A',
        color: '#FFFFFF',
        fontSize: '12px',
        fontWeight: 500,
        border: '1px solid rgba(255,255,255,0.12)',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        {online ? <Wifi size={13} color="#22C55E" /> : <WifiOff size={13} color="#EF4444" />}
        <span>Server: {online ? 'Online' : 'Offline'}</span>
      </span>
      <span style={{ opacity: 0.35 }}>|</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
        <Radio size={13} color={lindaReady ? '#22C55E' : '#F59E0B'} />
        <span>Linda: {lindaLabel}</span>
      </span>
      <button
        type="button"
        onClick={handleTogglePause}
        disabled={toggling}
        title={paused ? 'Resume all Linda campaigns' : 'Pause all Linda campaigns'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: '2px 8px',
          borderRadius: '9999px',
          border: 'none',
          cursor: toggling ? 'wait' : 'pointer',
          backgroundColor: paused ? '#EF4444' : '#1E293B',
          color: '#FFFFFF',
          fontSize: '11px',
          fontWeight: 600,
        }}
      >
        {paused ? <Play size={11} /> : <Pause size={11} />}
        <span>{paused ? 'Paused' : 'Active'}</span>
      </button>
    </div>
  );
};

export default TravelStatusPill;
