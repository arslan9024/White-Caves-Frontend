export type CodeSwitchLang = 'EN' | 'AR' | 'UR_HI';

export interface LindaThread {
  id: string;
  contactName: string;
  phone: string;
  cluster?: string;
  bedrooms?: number;
  maxBudgetAed?: number;
  lang: CodeSwitchLang;
  slaWaitMinutes: number;
  campaignTag?: string;
  takeoverActive: boolean;
  takeoverRemainingSec: number;
  lastMessage: string;
}

export const LINDA_SLASH_COMMANDS = [
  { cmd: '/units', label: 'Insert Privacy-Masked Unit Card' },
  { cmd: '/viewing', label: 'Propose Viewing Slots' },
  { cmd: '/formb', label: 'Send Form B / KYC Request' },
  { cmd: '/docs', label: 'Request Emirates ID & Passport' },
  { cmd: '/location', label: 'Send DAMAC Hills 2 Pin' },
] as const;

export function isThreadIsolatedFromLinda(thread: LindaThread): boolean {
  return thread.campaignTag === 'imran-campaign';
}

export function formatTakeoverCountdown(seconds: number): string {
  const mins = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
