// src/components/whatsapp/Inbox3ViewingDrawer.tsx (< 200 lines | AEG-042 & AEG-056)
import React, { useState } from 'react';
import { CalendarCheck, ArrowRightCircle } from 'lucide-react';
import {
  formatDubaiSlotPreview,
  maskInventoryOptionLabel,
} from '../../features/viewings/viewingUi.fp';

export interface ViewingInventoryOption {
  readonly propertyId: string;
  readonly cluster: string;
  readonly bedrooms: number;
  readonly priceAed: number;
}

export interface Inbox3ViewingDrawerProps {
  readonly threadId: string;
  readonly options: readonly ViewingInventoryOption[];
  readonly viewingStatus: 'IDLE' | 'PENDING_LANDLORD' | 'CONFIRMED' | 'COMPLETED';
  readonly onBookViewing: (payload: {
    threadId: string;
    propertyId: string;
    slotIso: string;
    dealType: 'LEASING' | 'SALE';
    notifyLandlord: boolean;
  }) => void;
  readonly onPromoteToDeal: (dealType: 'LEASING' | 'SALE') => void;
}

export const Inbox3ViewingDrawer: React.FC<Inbox3ViewingDrawerProps> = ({
  threadId,
  options,
  viewingStatus,
  onBookViewing,
  onPromoteToDeal,
}) => {
  const [propertyId, setPropertyId] = useState(options[0]?.propertyId ?? '');
  const [slotIso, setSlotIso] = useState('2026-12-15T10:00:00.000Z');
  const [dealType, setDealType] = useState<'LEASING' | 'SALE'>('LEASING');
  const [notifyLandlord, setNotifyLandlord] = useState(true);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <CalendarCheck className="h-4 w-4 text-red-500" />
          Book DH2 Viewing
        </div>
        {viewingStatus !== 'IDLE' && (
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {viewingStatus}
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        <select
          value={propertyId}
          onChange={e => setPropertyId(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
        >
          {options.map(opt => (
            <option key={opt.propertyId} value={opt.propertyId}>
              {maskInventoryOptionLabel(opt.cluster, opt.bedrooms, opt.priceAed)}
            </option>
          ))}
        </select>

        <div className="flex items-center justify-between gap-2">
          <input
            type="text"
            value={slotIso}
            onChange={e => setSlotIso(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950"
          />
          <span className="shrink-0 text-[11px] text-slate-500">
            {formatDubaiSlotPreview(slotIso)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(['LEASING', 'SALE'] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setDealType(t)}
              className={`rounded-md px-3 py-1 font-medium ${
                dealType === t
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={notifyLandlord}
            onChange={e => setNotifyLandlord(e.target.checked)}
          />
          Send Landlord WhatsApp Approval
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              onBookViewing({ threadId, propertyId, slotIso, dealType, notifyLandlord })
            }
            className="flex-1 rounded-lg bg-red-500 px-3 py-2 font-semibold text-white hover:bg-red-600"
          >
            Book DH2 Viewing
          </button>
          {viewingStatus === 'COMPLETED' && (
            <button
              type="button"
              onClick={() => onPromoteToDeal(dealType)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              <ArrowRightCircle className="h-3.5 w-3.5" /> Promote to Deal
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
