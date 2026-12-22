/**
 * Nina Real-Time Voice — Pure Functional Helpers (AEG-042, TURING-RETURN-STATUS-022)
 */

import { NINA_VOICE_COMMAND_PREFIXES } from './ninaVoice.constants';
import type {
  NinaNormalizedTranscript,
  NinaVoiceLanguage,
  NinaVoiceResult,
  NinaVoiceStatus,
} from './ninaVoice.types';

export function createVoiceResult<T = undefined>(
  ok: boolean,
  status: NinaVoiceStatus,
  data?: T,
  error?: string
): NinaVoiceResult<T> {
  return { ok, status, ...(data !== undefined ? { data } : {}), ...(error ? { error } : {}) };
}

export function normalizeTranscriptText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function extractVoiceCommand(
  normalizedText: string,
  prefixes: readonly string[] = NINA_VOICE_COMMAND_PREFIXES
): string | null {
  const lower = normalizedText.toLowerCase();
  for (const prefix of prefixes) {
    if (lower === prefix) return '';
    if (lower.startsWith(`${prefix} `)) {
      return normalizedText.slice(prefix.length).trim();
    }
  }
  return null;
}

export function processTranscript(
  raw: string,
  language: NinaVoiceLanguage
): NinaVoiceResult<NinaNormalizedTranscript> {
  const normalized = normalizeTranscriptText(raw);
  const command = extractVoiceCommand(normalized);
  return createVoiceResult(true, 'IDLE', {
    raw,
    normalized,
    command,
    language,
  });
}
