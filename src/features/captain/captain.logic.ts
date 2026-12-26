import { WHATSAPP_WA_ME_BASE_URL } from './captain.constants';

export function formatSplitLabel(split: number): string {
  const captainPct = Math.round(split * 100);
  const housePct = 100 - captainPct;
  return `${captainPct}/${housePct}`;
}

export function parseClusterList(raw: string): string[] {
  return raw
    .split(',')
    .map(c => c.trim())
    .filter(Boolean);
}

export function buildWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  return `${WHATSAPP_WA_ME_BASE_URL}/${digits}`;
}
