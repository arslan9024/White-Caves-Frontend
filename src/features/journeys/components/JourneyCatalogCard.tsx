import React, { FC } from 'react';
import { Clock, Zap } from 'lucide-react';
import type { JourneyDefinition } from '../../../types/journey';

interface JourneyCatalogCardProps {
  journey: JourneyDefinition;
  onLaunch: (journey: JourneyDefinition) => void;
}

export const JourneyCatalogCard: FC<JourneyCatalogCardProps> = ({ journey, onLaunch }) => (
  <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3 shadow-sm transition-all duration-200">
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{journey.icon}</span>
          <div>
            <h4 className="m-0 text-[0.92rem] font-extrabold text-slate-800">{journey.title}</h4>
            <span className="text-[0.7rem] text-slate-500 font-semibold">{journey.family}</span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[0.68rem] font-extrabold text-blue-500 bg-blue-500/10 py-0.5 px-2 rounded-md">
          <Clock size={11} />
          <span>{journey.estimatedMinutes}m</span>
        </span>
      </div>

      <p className="mt-2 mb-0 text-[0.78rem] text-slate-600 leading-relaxed">
        {journey.description}
      </p>

      <div className="flex gap-1 flex-wrap mt-2.5">
        {journey.steps.map((step, idx) => (
          <span
            key={step.id}
            className="text-[0.65rem] bg-slate-100 text-slate-600 py-0.5 px-1.5 rounded font-semibold"
          >
            {idx + 1}. {step.shortLabel || step.title}
          </span>
        ))}
      </div>
    </div>

    <button
      type="button"
      onClick={() => onLaunch(journey)}
      className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border-0 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-[0.8rem] font-extrabold cursor-pointer shadow-sm shadow-red-500/25 transition-all duration-150"
    >
      <Zap size={14} />
      <span>Launch Mission</span>
    </button>
  </div>
);
