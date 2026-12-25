import React from 'react';
import { X, Calculator, ShieldAlert, Building2 } from 'lucide-react';
import type { MetricItem } from './Metrics100Explorer';

interface MetricFormulaDrawerProps {
  readonly metric: MetricItem;
  readonly onClose: () => void;
}

export const MetricFormulaDrawer: React.FC<MetricFormulaDrawerProps> = ({ metric, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-6">
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-mono font-bold text-[#E31E24]">{metric.code}</span>
              <h3 className="text-xl font-bold text-[#0F172A]">{metric.name}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close formula drawer"
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase">
              <Calculator className="w-4 h-4 text-[#E31E24]" />
              <span>Executable Formula</span>
            </div>
            <code className="block text-sm font-mono text-[#0F172A] break-words">
              {metric.formulaText}
            </code>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500">Current Value</div>
              <div className="text-lg font-bold text-[#0F172A]">
                {metric.value.toLocaleString()} {metric.unit}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500">Benchmark Target</div>
              <div className="text-lg font-bold text-[#E31E24]">{metric.benchmarkTarget}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-[#0F172A]">
              <Building2 className="w-4 h-4 text-slate-500" />
              <span className="font-medium">Floor Owner:</span>
              <span>{metric.floorOwner}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#0F172A]">
              <ShieldAlert className="w-4 h-4 text-slate-500" />
              <span className="font-medium">Data Source:</span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100">
                {metric.source}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800"
        >
          Close
        </button>
      </div>
    </div>
  );
};
