/**
 * Nina Real-Time Voice — Types & Contracts (AEG-042)
 */

export type NinaVoiceStatus = 'IDLE' | 'LISTENING' | 'PROCESSING' | 'SPEAKING' | 'ERROR';

export type NinaVoiceLanguage = 'en-AE' | 'ar-AE';

export interface NinaVoiceConfig {
  readonly language: NinaVoiceLanguage;
  readonly continuous: boolean;
  readonly interimResults: boolean;
  readonly rate: number;
  readonly pitch: number;
  readonly volume: number;
}

export interface NinaVoiceResult<T = unknown> {
  readonly ok: boolean;
  readonly status: NinaVoiceStatus;
  readonly data?: T;
  readonly error?: string;
}

export interface NinaNormalizedTranscript {
  readonly raw: string;
  readonly normalized: string;
  readonly command: string | null;
  readonly language: NinaVoiceLanguage;
}

export interface NinaVoiceState {
  readonly status: NinaVoiceStatus;
  readonly language: NinaVoiceLanguage;
  readonly transcript: string;
  readonly interimTranscript: string;
  readonly error: string | null;
  readonly isSupported: boolean;
}
