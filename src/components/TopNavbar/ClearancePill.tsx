import React from 'react';
import { Eye, EyeOff, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const ClearancePill: React.FC = () => {
  const { dataClassification, privacyBlur, togglePrivacyBlur } = useTheme();

  const isConfidential = dataClassification === 'CONFIDENTIAL';
  const badgeStyle = isConfidential
    ? 'bg-[#E31E24]/15 text-[#E31E24] border-[#E31E24]/40'
    : dataClassification === 'PUBLIC'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/30';

  return (
    <div className="flex items-center gap-1.5">
      <span
        data-testid="clearance-pill"
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border ${badgeStyle}`}
        title={`Active Data Classification: ${dataClassification}`}
      >
        {isConfidential ? <ShieldAlert className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
        {isConfidential ? 'CONFIDENTIAL — FLOOR 13' : dataClassification}
      </span>
      <button
        type="button"
        onClick={togglePrivacyBlur}
        data-testid="privacy-blur-toggle"
        aria-pressed={privacyBlur}
        title={
          privacyBlur ? 'Disable Privacy Blur' : 'Enable Privacy Blur (Shoulder-Surfing Protection)'
        }
        className={`p-1.5 rounded-lg border transition-colors ${
          privacyBlur
            ? 'bg-[#E31E24] text-white border-[#E31E24]'
            : 'bg-transparent text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        {privacyBlur ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
};
