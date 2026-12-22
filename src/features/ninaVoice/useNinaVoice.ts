/**
 * Nina Real-Time Voice — React Hook (AEG-042, TURING-RETURN-STATUS-022)
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { NINA_VOICE_DEFAULT_CONFIG, NINA_VOICE_ERRORS } from './ninaVoice.constants';
import { createVoiceResult, normalizeTranscriptText } from './ninaVoice.fp';
import type {
  NinaVoiceConfig,
  NinaVoiceLanguage,
  NinaVoiceResult,
  NinaVoiceStatus,
} from './ninaVoice.types';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function useNinaVoice(initialConfig: Partial<NinaVoiceConfig> = {}) {
  const [status, setStatus] = useState<NinaVoiceStatus>('IDLE');
  const [language, setLanguage] = useState<NinaVoiceLanguage>(
    initialConfig.language ?? NINA_VOICE_DEFAULT_CONFIG.language
  );
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isSupported = getSpeechRecognitionCtor() !== null;

  const stopListening = useCallback((): NinaVoiceResult => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setInterimTranscript('');
    setStatus('IDLE');
    return createVoiceResult(true, 'IDLE');
  }, []);

  const startListening = useCallback((): NinaVoiceResult => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError(NINA_VOICE_ERRORS.UNSUPPORTED);
      setStatus('ERROR');
      return createVoiceResult(false, 'ERROR', undefined, NINA_VOICE_ERRORS.UNSUPPORTED);
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    const recognition = new Ctor();
    recognition.lang = language;
    recognition.continuous = initialConfig.continuous ?? NINA_VOICE_DEFAULT_CONFIG.continuous;
    recognition.interimResults =
      initialConfig.interimResults ?? NINA_VOICE_DEFAULT_CONFIG.interimResults;

    recognition.onstart = () => {
      setError(null);
      setStatus('LISTENING');
    };

    recognition.onresult = event => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalText += `${piece} `;
        } else {
          interimText += piece;
        }
      }
      if (finalText) {
        setTranscript(prev => normalizeTranscriptText(`${prev} ${finalText}`));
      }
      setInterimTranscript(normalizeTranscriptText(interimText));
    };

    recognition.onerror = event => {
      const errCode = event.error ?? 'unknown';
      const message =
        errCode === 'not-allowed' || errCode === 'service-not-allowed'
          ? NINA_VOICE_ERRORS.PERMISSION_DENIED
          : errCode === 'no-speech'
            ? NINA_VOICE_ERRORS.NO_SPEECH
            : `Voice recognition error: ${errCode}`;
      setError(message);
      setStatus('ERROR');
    };

    recognition.onend = () => {
      setInterimTranscript('');
      setStatus(prev => (prev === 'ERROR' ? 'ERROR' : 'IDLE'));
    };

    recognitionRef.current = recognition;
    recognition.start();
    return createVoiceResult(true, 'LISTENING');
  }, [initialConfig.continuous, initialConfig.interimResults, language]);

  const speak = useCallback(
    (text: string): NinaVoiceResult<string> => {
      const clean = normalizeTranscriptText(text);
      if (!clean) {
        return createVoiceResult<string>(false, 'ERROR', undefined, NINA_VOICE_ERRORS.EMPTY_TEXT);
      }
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        setError(NINA_VOICE_ERRORS.TTS_UNSUPPORTED);
        setStatus('ERROR');
        return createVoiceResult<string>(
          false,
          'ERROR',
          undefined,
          NINA_VOICE_ERRORS.TTS_UNSUPPORTED
        );
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = language;
      utterance.rate = initialConfig.rate ?? NINA_VOICE_DEFAULT_CONFIG.rate;
      utterance.pitch = initialConfig.pitch ?? NINA_VOICE_DEFAULT_CONFIG.pitch;
      utterance.volume = initialConfig.volume ?? NINA_VOICE_DEFAULT_CONFIG.volume;

      utterance.onstart = () => {
        setError(null);
        setStatus('SPEAKING');
      };
      utterance.onend = () => setStatus('IDLE');
      utterance.onerror = () => setStatus('ERROR');

      window.speechSynthesis.speak(utterance);
      return createVoiceResult(true, 'SPEAKING', clean);
    },
    [initialConfig.pitch, initialConfig.rate, initialConfig.volume, language]
  );

  const stopSpeaking = useCallback((): NinaVoiceResult => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setStatus('IDLE');
    return createVoiceResult(true, 'IDLE');
  }, []);

  const clearTranscript = useCallback((): NinaVoiceResult => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    return createVoiceResult(true, 'IDLE');
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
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
  };
}
