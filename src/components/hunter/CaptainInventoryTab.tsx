import React from 'react';
import { Home, Phone } from 'lucide-react';
import type { CaptainInventoryItem } from './captainPortal.types';

interface CaptainInventoryTabProps {
  title: string;
  items: readonly CaptainInventoryItem[];
}

export const CaptainInventoryTab: React.FC<CaptainInventoryTabProps> = ({ title, items }) => {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
        No properties in {title} yet. Update a lead status in &ldquo;My Leads&rdquo; to move it
        here.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(item => (
        <div
          key={item.id}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500">
              <Home className="w-4 h-4" />
              {item.purpose === 'RENT' ? 'Available for Rent' : 'Available for Sale'}
            </span>
            <span className="text-xs text-slate-400">Unit {item.unitNumber}</span>
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {item.area} — {item.cluster}
          </h3>
          <p className="text-sm text-slate-600">Owner: {item.ownerName}</p>
          {item.ownerMobile && (
            <p className="text-xs text-slate-500 inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> {item.ownerMobile}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};
