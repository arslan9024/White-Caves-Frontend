/**
 * NinaVoiceControls — Real-Time Voice UI Bar (AEG-042, zero inline styles)
 */

import React, { useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Globe, Trash2, AlertCircle, Send } from 'lucide-react';
import { useNinaVoice } from '../../../features/ninaVoice/useNinaVoice';
import { NINA_VOICE_LANGUAGES } from '../../../features/ninaVoice/ninaVoice.constants';
import type { NinaVoiceLanguage } from '../../../features/ninaVoice/ninaVoice.types';

export interface NinaVoiceControlsProps {
  onTranscriptChange?: (transcript: string) => void;
  onDispatchTranscript?: (transcript: string, language: NinaVoiceLanguage) => void;
  dispatchLabel?: string;
}

export const NinaVoiceControls: React.FC<NinaVoiceControlsProps> = ({
  onTranscriptChange,
  onDispatchTranscript,
  dispatchLabel = 'Send',
}) => {
  const {
    status,
    language,
    setLanguage,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    clearTranscript,
  } = useNinaVoice();

  const isListening = status === 'LISTENING';
  const isSpeaking = status === 'SPEAKING';
  const displayTranscript = [transcript, interimTranscript].filter(Boolean).join(' ').trim();

  useEffect(() => {
    if (onTranscriptChange) {
      onTranscriptChange(displayTranscript);
    }
  }, [displayTranscript, onTranscriptChange]);

  const handleDispatch = () => {
    if (onDispatchTranscript && displayTranscript) {
      onDispatchTranscript(displayTranscript, language);
      clearTranscript();
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleToggleLanguage = () => {
    const next: NinaVoiceLanguage = language === 'en-AE' ? 'ar-AE' : 'en-AE';
    setLanguage(next);
  };

  const handleSpeakTranscript = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else if (displayTranscript) {
      speak(displayTranscript);
    }
  };

  return (
    <section
      aria-label="Nina Real-Time Voice Controls"
      data-testid="nina-voice-controls"
      className="mb-4 rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-3 text-slate-100 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMic}
            data-testid="nina-voice-mic-btn"
            aria-pressed={isListening}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              isListening
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30'
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>{isListening ? 'Stop Listening' : 'Talk to Nina'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLanguage}
            data-testid="nina-voice-lang-btn"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span>{NINA_VOICE_LANGUAGES[language].shortLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleSpeakTranscript}
            disabled={!displayTranscript && !isSpeaking}
            data-testid="nina-voice-speak-btn"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSpeaking ? (
              <VolumeX className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>{isSpeaking ? 'Stop' : 'Speak'}</span>
          </button>

          {displayTranscript && onDispatchTranscript && (
            <button
              type="button"
              onClick={handleDispatch}
              data-testid="nina-voice-dispatch-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{dispatchLabel}</span>
            </button>
          )}

          {displayTranscript && (
            <button
              type="button"
              onClick={clearTranscript}
              data-testid="nina-voice-clear-btn"
              aria-label="Clear transcript"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-400 hover:text-slate-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            data-testid="nina-voice-status"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${
              isListening
                ? 'bg-red-500/20 text-red-300'
                : isSpeaking
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : status === 'ERROR'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-slate-800 text-slate-400'
            }`}
          >
            {status}
          </span>
          {!isSupported && <span className="text-amber-400">Browser STT unavailable</span>}
        </div>
      </div>

      {displayTranscript && (
        <p
          data-testid="nina-voice-transcript"
          dir={language === 'ar-AE' ? 'rtl' : 'ltr'}
          className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200"
        >
          {displayTranscript}
        </p>
      )}

      {error && (
        <div
          role="alert"
          data-testid="nina-voice-error"
          className="mt-2 flex items-center gap-1.5 text-xs text-amber-300"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
};
