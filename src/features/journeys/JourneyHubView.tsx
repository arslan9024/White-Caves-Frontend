import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  ClipboardList,
  CreditCard,
  Crown,
  Handshake,
  Home,
  Map,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wrench,
} from 'lucide-react';
import { getAllJourneys, getJourneyById } from './registry/journeyRegistry';
import type { JourneyDefinition } from '../../types/journey';
import { JourneyEngineService } from '../../services/journeys/journeyEngineService';
import { JourneyShell } from './components/JourneyShell';
import { JourneyCatalogCard } from './components/JourneyCatalogCard';
import { JourneyAuditHistoryPanel } from './components/JourneyAuditHistoryPanel';

export interface AuthUser {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  [key: string]: unknown;
}

interface JourneyHubViewProps {
  moduleId?: string;
  role?: string;
  user?: AuthUser;
}

const JOURNEY_CATEGORIES: Array<{ id: string; label: string; icon: React.ReactNode }> = [
  { id: 'all', label: 'All 20 Journeys', icon: <Sparkles size={13} /> },
  { id: 'leasing', label: 'Leasing', icon: <ClipboardList size={13} /> },
  { id: 'sales', label: 'Sales', icon: <Handshake size={13} /> },
  { id: 'finance', label: 'Finance', icon: <CreditCard size={13} /> },
  { id: 'wealth', label: 'VIP Wealth', icon: <Crown size={13} /> },
  { id: 'compliance', label: 'Compliance', icon: <ShieldCheck size={13} /> },
  { id: 'property', label: 'Property', icon: <Home size={13} /> },
  { id: 'projects', label: 'Off-Plan', icon: <Building2 size={13} /> },
  { id: 'marketing', label: 'Marketing', icon: <Target size={13} /> },
  { id: 'community', label: 'Community', icon: <Users size={13} /> },
  { id: 'property-management', label: 'Management', icon: <Wrench size={13} /> },
];

export const JourneyHubView: React.FC<JourneyHubViewProps> = ({ moduleId }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeJourney, setActiveJourney] = useState<JourneyDefinition | null>(null);
  const [viewTab, setViewTab] = useState<'catalog' | 'history'>('catalog');

  const allJourneys = useMemo(() => getAllJourneys(), []);
  const lifecycleHistory = JourneyEngineService.getLifecycleHistory();

  useEffect(() => {
    if (moduleId && moduleId !== 'journeys') {
      const found = getJourneyById(moduleId);
      if (found) setActiveJourney(found);
    }
  }, [moduleId]);

  const filteredJourneys = useMemo(
    () =>
      allJourneys.filter(j => {
        const matchCat = selectedCategory === 'all' || j.category === selectedCategory;
        const q = searchQuery.toLowerCase();
        const matchQuery =
          j.title.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.family.toLowerCase().includes(q);
        return matchCat && matchQuery;
      }),
    [allJourneys, selectedCategory, searchQuery]
  );

  return (
    <div className="flex flex-col gap-5 font-sans">
      {/* Top Banner & Stats */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-red-500/25 shadow-xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Map size={22} className="text-red-500" />
            <h2 className="m-0 text-[1.4rem] font-extrabold text-white tracking-tight">
              White Caves Flagship Life Cycle Journeys
            </h2>
            <span className="text-[0.72rem] font-extrabold text-red-500 bg-red-500/15 border border-red-500/30 py-0.5 px-2 rounded-full">
              20 Core Missions Active
            </span>
          </div>
          <p className="mt-1.5 mb-0 text-[0.85rem] text-slate-400">
            Guided real estate operating engine enforcing RERA compliance, DLD workflows, and
            zero-mistake execution.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewTab('catalog')}
            className={`inline-flex items-center gap-1.5 py-2 px-4 rounded-lg border-0 text-white text-[0.82rem] font-extrabold cursor-pointer transition-all duration-200 ${
              viewTab === 'catalog' ? 'bg-red-500' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <ClipboardList size={14} />
            <span>Missions Catalog (20)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('history')}
            className={`inline-flex items-center gap-1.5 py-2 px-4 rounded-lg border-0 text-white text-[0.82rem] font-extrabold cursor-pointer transition-all duration-200 ${
              viewTab === 'history' ? 'bg-red-500' : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            <ScrollText size={14} />
            <span>Audit History ({lifecycleHistory.length})</span>
          </button>
        </div>
      </div>

      {viewTab === 'catalog' ? (
        <>
          <div className="flex items-center justify-between flex-wrap gap-2.5 bg-white py-3 px-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {JOURNEY_CATEGORIES.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCategory(c.id)}
                  className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg border text-[0.78rem] font-bold cursor-pointer whitespace-nowrap transition-all duration-150 ${
                    selectedCategory === c.id
                      ? 'border-red-500 bg-gradient-to-br from-red-500 to-red-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {c.icon}
                  <span>{c.label}</span>
                </button>
              ))}
            </div>

            <div className="relative min-w-[240px]">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search missions, DLD, Ejari..."
                className="w-full py-1.5 pr-3 pl-8 rounded-lg border border-slate-300 text-[0.8rem] outline-none focus:border-red-400"
              />
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
            {filteredJourneys.map(journey => (
              <JourneyCatalogCard key={journey.id} journey={journey} onLaunch={setActiveJourney} />
            ))}
          </div>
        </>
      ) : (
        <JourneyAuditHistoryPanel lifecycleHistory={lifecycleHistory} />
      )}

      {activeJourney && (
        <JourneyShell
          definition={activeJourney}
          isOpen={!!activeJourney}
          onClose={() => setActiveJourney(null)}
          onLaunchJourney={id => {
            const found = getJourneyById(id);
            if (found) setActiveJourney(found);
          }}
        />
      )}
    </div>
  );
};

export default JourneyHubView;
