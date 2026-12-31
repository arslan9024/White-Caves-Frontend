import React from 'react';
import { Calendar } from 'lucide-react';

export const SocialContentCalendar: React.FC = () => {
  const scheduled = [
    { id: '1', day: 'Mon', cluster: 'Victoria', format: 'REEL', status: 'SCHEDULED' },
    { id: '2', day: 'Wed', cluster: 'Centaury', format: 'TIKTOK_VIDEO', status: 'SCHEDULED' },
    { id: '3', day: 'Fri', cluster: 'Primrose', format: 'CAROUSEL', status: 'DRAFT' },
  ];

  return (
    <div className="space-y-3" data-testid="social-content-calendar">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <Calendar className="w-4 h-4 text-red-500" />
        <span>Weekly DAMAC Hills 2 Publishing Schedule</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {scheduled.map(item => (
          <div key={item.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
            <div className="text-xs font-bold text-slate-500">{item.day}</div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5">{item.cluster}</div>
            <div className="text-xs text-slate-600 mt-1">
              {item.format} · {item.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
