import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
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
});
