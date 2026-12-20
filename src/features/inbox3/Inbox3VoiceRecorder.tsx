import React, { useEffect, useRef, useState } from 'react';
import { Mic, Send, Trash2 } from 'lucide-react';
import type { Inbox3Strings } from './inbox3.i18n';
import { formatDuration } from './inbox3.utils';
import { INBOX3_TIMING } from './inbox3.constants';

interface Inbox3VoiceRecorderProps {
  strings: Inbox3Strings;
  onSendVoiceNote: (file: File) => void;
}

export const Inbox3VoiceRecorder: React.FC<Inbox3VoiceRecorderProps> = ({
  strings,
  onSendVoiceNote,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const cleanup = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
    setIsRecording(false);
    setElapsed(0);
  };

  useEffect(() => cleanup, []);

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      cancelledRef.current = false;

      recorder.ondataavailable = e => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        if (!cancelledRef.current && chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          const file = new File([blob], `voice-${Date.now()}.webm`, {
            type: blob.type || 'audio/webm',
          });
          onSendVoiceNote(file);
        }
        cleanup();
      };

      recorder.start();
      setIsRecording(true);
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        setElapsed(prev => prev + 1);
      }, INBOX3_TIMING.VOICE_TICK_MS);
    } catch (err) {
      console.warn('[Inbox3VoiceRecorder] recording start failed:', err);
      cleanup();
    }
  };

  if (!isRecording) {
    return (
      <button
        type="button"
        title={strings.recordVoice}
        onClick={() => void startRecording()}
        className="p-2.5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white hover:opacity-90 transition"
      >
        <Mic size={17} />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-white dark:bg-[#2A3942] rounded-full px-3 py-1.5 shadow-sm">
      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
      <span className="text-xs font-mono text-slate-700 dark:text-slate-200">
        {formatDuration(elapsed)}
      </span>
      <button
        type="button"
        title={strings.cancelRecording}
        onClick={() => {
          cancelledRef.current = true;
          recorderRef.current?.stop();
        }}
        className="p-1 text-slate-500 hover:text-red-500 transition"
      >
        <Trash2 size={15} />
      </button>
      <button
        type="button"
        title={strings.stopRecording}
        onClick={() => {
          cancelledRef.current = false;
          recorderRef.current?.stop();
        }}
        className="p-1.5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white"
      >
        <Send size={14} />
      </button>
    </div>
  );
};
