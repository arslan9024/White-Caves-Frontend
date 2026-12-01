import React from 'react';
import { Share2 } from 'lucide-react';
import {
  buildPrivacySafeFlyerText,
  type PrivacySafeFlyerInput,
} from './WhatsAppFlyerGenerator.logic';

export interface WhatsAppFlyerGeneratorViewProps {
  unit: PrivacySafeFlyerInput;
  onShare?: (flyerText: string) => void;
}

export const WhatsAppFlyerGeneratorView: React.FC<WhatsAppFlyerGeneratorViewProps> = ({
  unit,
  onShare,
}) => {
  const flyerText = buildPrivacySafeFlyerText(unit);

  return (
    <div className="p-4 rounded-xl bg-[#0F172A] text-white border-2 border-[#E31E24] space-y-3 max-w-sm">
      <div className="text-[10px] font-bold tracking-wider uppercase text-[#E31E24]">
        White Caves · Privacy-Safe Flyer
      </div>
      <div className="text-base font-bold">
        {unit.bedrooms}BR {unit.layout} · {unit.cluster}
      </div>
      <div className="text-sm text-slate-300">
        AED {unit.rentAed.toLocaleString('en-AE')} · {unit.cheques} Cheques
      </div>
      <div className="text-xs text-slate-400">Trakheesi: {unit.trakheesiNo}</div>
      <button
        type="button"
        onClick={() => onShare?.(flyerText)}
        className="w-full py-2 rounded-lg bg-[#E31E24] text-white text-xs font-bold flex items-center justify-center gap-1.5"
      >
        <Share2 className="w-3.5 h-3.5" /> Share via WhatsApp
      </button>
    </div>
  );
};

export default WhatsAppFlyerGeneratorView;
