import React, { useState } from 'react';
import { Film, Calendar, CheckCircle2, TrendingUp, PenSquare } from 'lucide-react';
import { SocialPostComposer } from './SocialPostComposer';
import { ReelsBatchStudio } from './ReelsBatchStudio';
import { SocialContentCalendar } from './SocialContentCalendar';
import { SocialApprovalQueue } from './SocialApprovalQueue';
import { SocialRoiAttributionCard } from './SocialRoiAttributionCard';

type SocialTab = 'composer' | 'batch' | 'calendar' | 'approval' | 'roas';

export const SocialCommandCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SocialTab>('batch');

  const tabs: ReadonlyArray<{
    readonly id: SocialTab;
    readonly label: string;
    readonly icon: React.ReactNode;
  }> = [
    { id: 'batch', label: 'Reels & TikTok Batch Studio', icon: <Film className="w-4 h-4" /> },
    { id: 'composer', label: 'Post Composer', icon: <PenSquare className="w-4 h-4" /> },
    { id: 'calendar', label: 'Content Calendar', icon: <Calendar className="w-4 h-4" /> },
    { id: 'approval', label: 'Approval Queue', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'roas', label: 'ROAS & Commission', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <section
      className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-6"
      data-testid="social-command-center"
    >
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
            FLOOR 02 · AI SOCIAL PULSE
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Social Media, Batch Video &amp; ROAS Command Center
          </h2>
          <p className="text-sm text-slate-600">
            DAMAC Hills 2 Reels/TikTok script generation, AEG-043-P privacy guard, RERA Trakheesi
            lock, and WhatsApp Linda attribution.
          </p>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2" aria-label="Social Command Center Tabs">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div>
        {activeTab === 'batch' && <ReelsBatchStudio />}
        {activeTab === 'composer' && <SocialPostComposer />}
        {activeTab === 'calendar' && <SocialContentCalendar />}
        {activeTab === 'approval' && <SocialApprovalQueue />}
        {activeTab === 'roas' && <SocialRoiAttributionCard />}
      </div>
    </section>
  );
};

export default SocialCommandCenter;
