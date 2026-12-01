export type NinaState = 'Idle' | 'Listening' | 'Thinking' | 'Speaking' | 'Alert';

export interface NinaQuickAction {
  id: string;
  label: string;
  prompt: string;
  requiresConfirmation: boolean;
}

export const NINA_QUICK_ACTIONS: NinaQuickAction[] = [
  {
    id: 'briefing',
    label: 'Morning Briefing',
    prompt: 'Read my 8:00 AM Dubai executive briefing',
    requiresConfirmation: false,
  },
  {
    id: 'hot-leads',
    label: 'Hot Leads',
    prompt: 'Show hot Linda leads waiting > 5 min',
    requiresConfirmation: false,
  },
  {
    id: 'viewings',
    label: "Today's Viewings",
    prompt: 'What viewings do I have today?',
    requiresConfirmation: false,
  },
  {
    id: 'permits',
    label: 'Expiring Permits',
    prompt: 'Check expiring Trakheesi permits and PDC cheques this week',
    requiresConfirmation: false,
  },
  {
    id: 'campaigns',
    label: 'Campaign Status',
    prompt: 'Pause all outbound campaigns',
    requiresConfirmation: true,
  },
];

export function getNinaRingClass(state: NinaState): string {
  switch (state) {
    case 'Listening':
      return 'ring-2 ring-[var(--wc-red)] animate-pulse';
    case 'Thinking':
      return 'ring-2 ring-amber-400 animate-spin';
    case 'Speaking':
      return 'ring-2 ring-emerald-400';
    case 'Alert':
      return 'ring-2 ring-[var(--wc-red)]';
    default:
      return 'ring-1 ring-slate-600';
  }
}
