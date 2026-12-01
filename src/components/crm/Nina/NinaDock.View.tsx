import React, { useEffect, useState } from 'react';
import { Mic, MicOff, ShieldCheck, X } from 'lucide-react';
import {
  getNinaRingClass,
  NINA_QUICK_ACTIONS,
  type NinaQuickAction,
  type NinaState,
} from './NinaDock.logic';

export interface NinaDockViewProps {
  initialOpen?: boolean;
  onExecuteIntent?: (action: NinaQuickAction) => void;
}

export const NinaDockView: React.FC<NinaDockViewProps> = ({
  initialOpen = false,
  onExecuteIntent,
}) => {
  const [open, setOpen] = useState(initialOpen);
  const [ninaState, setNinaState] = useState<NinaState>('Idle');
  const [pendingConfirm, setPendingConfirm] = useState<NinaQuickAction | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleActionClick = (action: NinaQuickAction) => {
    if (action.requiresConfirmation) {
      setPendingConfirm(action);
      setNinaState('Alert');
      return;
    }
    setNinaState('Thinking');
    onExecuteIntent?.(action);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ zIndex: 'var(--z-nina-dock, 850)' as unknown as number }}
        className="fixed bottom-5 right-5 px-4 py-2.5 rounded-full bg-[#0F172A] text-white border-2 border-[#E31E24] shadow-lg text-xs font-bold flex items-center gap-2"
      >
        <Mic className="w-4 h-4 text-[#E31E24]" /> Nina (Alt+N)
      </button>
    );
  }

  return (
    <aside
      aria-label="Nina Executive AI Assistant"
      style={{ zIndex: 'var(--z-nina-dock, 850)' as unknown as number }}
      className="fixed top-16 right-0 bottom-0 w-80 bg-[#0F172A] text-white border-l border-slate-700 flex flex-col justify-between p-4 shadow-2xl"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full bg-[#E31E24] flex items-center justify-center font-bold ${getNinaRingClass(ninaState)}`}
            >
              N
            </div>
            <div>
              <div className="text-sm font-bold">Nina Executive AI</div>
              <div className="text-[11px] text-slate-400">State: {ninaState} · EN/AR</div>
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close Nina">
            <X className="w-4 h-4 text-slate-400 hover:text-white" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {NINA_QUICK_ACTIONS.map(a => (
            <button
              key={a.id}
              type="button"
              onClick={() => handleActionClick(a)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-[#E31E24] transition-colors"
            >
              {a.label}
            </button>
          ))}
        </div>

        {pendingConfirm && (
          <div className="p-3 rounded-lg bg-slate-800 border border-[#E31E24] space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#E31E24]">
              <ShieldCheck className="w-4 h-4" /> Confirm Write Action
            </div>
            <p className="text-slate-300">{pendingConfirm.prompt}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onExecuteIntent?.(pendingConfirm);
                  setPendingConfirm(null);
                  setNinaState('Idle');
                }}
                className="px-2.5 py-1 rounded bg-[#E31E24] text-white font-semibold"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingConfirm(null);
                  setNinaState('Idle');
                }}
                className="px-2.5 py-1 rounded bg-slate-700 text-slate-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setNinaState(s => (s === 'Listening' ? 'Idle' : 'Listening'))}
        className="w-full py-2.5 rounded-lg bg-[#E31E24] text-white font-semibold text-xs flex items-center justify-center gap-2"
      >
        {ninaState === 'Listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        {ninaState === 'Listening' ? 'Stop Listening' : 'Push to Talk'}
      </button>
    </aside>
  );
};

export default NinaDockView;
