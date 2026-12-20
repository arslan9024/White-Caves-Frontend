import React, { FC } from 'react';
import { CheckCircle2, FolderOpen, ScrollText } from 'lucide-react';
import type { JourneySession } from '../../../types/journey';

interface JourneyAuditHistoryPanelProps {
  lifecycleHistory: JourneySession[];
}

export const JourneyAuditHistoryPanel: FC<JourneyAuditHistoryPanelProps> = ({
  lifecycleHistory,
}) => (
  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
    <h3 className="m-0 mb-4 text-base font-extrabold text-slate-800 flex items-center gap-2">
      <ScrollText size={18} className="text-red-500" />
      <span>Completed Journey Execution Audit Vault</span>
    </h3>
    {lifecycleHistory.length === 0 ? (
      <div className="text-center p-8 text-slate-500">
        <div className="inline-flex justify-center mb-2">
          <FolderOpen size={32} className="text-slate-400" />
        </div>
        <p className="mt-2 mb-0 text-[0.85rem]">
          No completed journeys in this session yet. Launch any of the 20 missions above to build
          immutable audit history.
        </p>
      </div>
    ) : (
      <div className="flex flex-col gap-2.5">
        {lifecycleHistory.map(entry => (
          <div
            key={entry.sessionId}
            className="py-3 px-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
          >
            <div>
              <span className="text-[0.85rem] font-extrabold text-slate-800">
                {entry.result?.title || entry.journeyId}
              </span>
              <span className="text-[0.72rem] text-slate-500 block mt-0.5">
                Ref: {entry.result?.referenceNumber || entry.sessionId} • Completed on{' '}
                {new Date(entry.updatedAt || entry.createdAt).toLocaleString()}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[0.72rem] font-extrabold text-green-600 bg-green-600/10 py-0.5 px-2.5 rounded-full">
              <CheckCircle2 size={13} />
              <span>100% Ready</span>
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);
