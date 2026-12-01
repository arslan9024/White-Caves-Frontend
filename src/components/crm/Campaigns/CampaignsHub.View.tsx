import React, { useState } from 'react';
import { Megaphone, OctagonAlert, Rss } from 'lucide-react';
import {
  DAMAC_HILLS_2_PLAYBOOKS,
  PORTAL_XML_SUPERVISOR,
  type CampaignPlaybook,
} from './CampaignsHub.logic';

export const CampaignsHubView: React.FC = () => {
  const [playbooks, setPlaybooks] = useState<CampaignPlaybook[]>(DAMAC_HILLS_2_PLAYBOOKS);

  const handleEmergencyStopAll = () => {
    setPlaybooks(prev => prev.map(p => ({ ...p, status: 'Stopped' })));
  };

  return (
    <section className="p-6 space-y-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[var(--wc-red)]" />
          <div>
            <h1 className="text-xl font-bold">DAMAC Hills 2 Campaigns Hub</h1>
            <p className="text-xs text-[var(--text-muted)]">
              Quiet Hours: 09:00–20:30 Asia/Dubai · 72h DNC Guard Active
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleEmergencyStopAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[var(--wc-red)] text-white"
        >
          <OctagonAlert className="w-4 h-4" /> Emergency Stop All
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {playbooks.map(pb => (
          <div
            key={pb.id}
            className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">{pb.title}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--wc-red-soft)] text-[var(--wc-red)]">
                {pb.status}
              </span>
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Audience: {pb.audience} · Sent: {pb.sentCount} · Replied: {pb.repliedCount} ·
              Viewings: {pb.viewingsBooked}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Rss className="w-4 h-4 text-[var(--wc-red)]" />
          <div>
            <div className="text-sm font-semibold">
              Portal XML Syndication — {PORTAL_XML_SUPERVISOR.name} (
              {PORTAL_XML_SUPERVISOR.seatCode})
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Feed: {PORTAL_XML_SUPERVISOR.feedEndpoint} ·{' '}
              {PORTAL_XML_SUPERVISOR.portals.join(' · ')}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CampaignsHubView;
