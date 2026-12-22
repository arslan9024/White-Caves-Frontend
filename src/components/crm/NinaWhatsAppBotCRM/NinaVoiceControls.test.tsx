import { describe, expect, it, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { NinaVoiceControls } from './NinaVoiceControls';

describe('NinaVoiceControls', () => {
  it('renders mic, language, and speak controls with IDLE status', () => {
    render(<NinaVoiceControls />);
    expect(screen.getByTestId('nina-voice-controls')).toBeInTheDocument();
    expect(screen.getByTestId('nina-voice-mic-btn')).toHaveTextContent('Talk to Nina');
    expect(screen.getByTestId('nina-voice-lang-btn')).toHaveTextContent('EN');
    expect(screen.getByTestId('nina-voice-status')).toHaveTextContent('IDLE');
  });

  it('toggles language between EN and AR', () => {
    render(<NinaVoiceControls />);
    const langBtn = screen.getByTestId('nina-voice-lang-btn');
    expect(langBtn).toHaveTextContent('EN');
    fireEvent.click(langBtn);
    expect(langBtn).toHaveTextContent('AR');
  });

  it('shows unsupported error when SpeechRecognition is unavailable', () => {
    render(<NinaVoiceControls />);
    fireEvent.click(screen.getByTestId('nina-voice-mic-btn'));
    expect(screen.getByTestId('nina-voice-status')).toHaveTextContent('ERROR');
    expect(screen.getByTestId('nina-voice-error')).toBeInTheDocument();
  });

  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
  });

  it('dispatches finalized voice transcript to message composition and clears it', () => {
    let instance: {
      onstart: (() => void) | null;
      onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    } | null = null;

    (window as unknown as Record<string, unknown>).SpeechRecognition = class {
      lang = 'en-AE';
      continuous = true;
      interimResults = true;
      onstart: (() => void) | null = null;
      onresult = null;
      onerror = null;
      onend = null;
      constructor() {
        instance = this as typeof instance;
      }
      start() {
        this.onstart?.();
      }
      stop() {}
      abort() {}
    };

    const onTranscriptChange = vi.fn();
    const onDispatchTranscript = vi.fn();

    render(
      <NinaVoiceControls
        onTranscriptChange={onTranscriptChange}
        onDispatchTranscript={onDispatchTranscript}
        dispatchLabel="Send to Nadia"
      />
    );

    fireEvent.click(screen.getByTestId('nina-voice-mic-btn'));
    act(() => {
      instance?.onresult?.({
        resultIndex: 0,
        results: [{ isFinal: true, 0: { transcript: 'Show me Dubai Marina villas' } }],
      });
    });

    expect(onTranscriptChange).toHaveBeenCalledWith('Show me Dubai Marina villas');
    const dispatchBtn = screen.getByTestId('nina-voice-dispatch-btn');
    expect(dispatchBtn).toHaveTextContent('Send to Nadia');

    fireEvent.click(dispatchBtn);
    expect(onDispatchTranscript).toHaveBeenCalledWith('Show me Dubai Marina villas', 'en-AE');
    expect(screen.queryByTestId('nina-voice-dispatch-btn')).not.toBeInTheDocument();
  });
});
