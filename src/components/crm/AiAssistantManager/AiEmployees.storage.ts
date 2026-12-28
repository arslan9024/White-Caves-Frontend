import type { AiAgentRecord } from './AiAssistantManager.types';

export const AIAMS_STORAGE_KEY = 'wc_aiams_agents_v2';
export const AIAMS_SYNC_EVENT = 'wc-aiams-agents-updated';

export function loadAiAgentsFromStorage(fallback: AiAgentRecord[]): AiAgentRecord[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(AIAMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to canonical seed
  }
  return fallback;
}

export function saveAiAgentsToStorage(agents: AiAgentRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AIAMS_STORAGE_KEY, JSON.stringify(agents));
    window.dispatchEvent(new CustomEvent(AIAMS_SYNC_EVENT, { detail: agents }));
  } catch {
    // Ignore storage quota errors in test/restricted environments
  }
}
