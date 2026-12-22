/**
 * Nina Real-Time Voice — Constants & Configuration (AEG-042)
 */

import type { NinaVoiceConfig, NinaVoiceLanguage } from './ninaVoice.types';

export const NINA_VOICE_LANGUAGES: Record<
  NinaVoiceLanguage,
  { label: string; shortLabel: string }
> = {
  'en-AE': { label: 'English (UAE)', shortLabel: 'EN' },
  'ar-AE': { label: 'Arabic (UAE)', shortLabel: 'AR' },
};

export const NINA_VOICE_DEFAULT_CONFIG: NinaVoiceConfig = {
  language: 'en-AE',
  continuous: false,
  interimResults: true,
  rate: 1.0,
  pitch: 1.0,
  volume: 1.0,
};

export const NINA_VOICE_COMMAND_PREFIXES: readonly string[] = [
  'nina',
  'hey nina',
  'ok nina',
  'نينا',
  'يا نينا',
];

export const NINA_VOICE_ERRORS = {
  UNSUPPORTED: 'Speech recognition is not supported in this browser.',
  PERMISSION_DENIED: 'Microphone permission was denied. Please allow mic access.',
  NO_SPEECH: 'No speech detected. Please try speaking again.',
  TTS_UNSUPPORTED: 'Text-to-speech synthesis is not supported in this browser.',
  EMPTY_TEXT: 'Cannot speak an empty message.',
} as const;
