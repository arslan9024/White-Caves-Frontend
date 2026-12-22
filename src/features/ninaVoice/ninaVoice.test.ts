import { describe, expect, it } from 'vitest';
import {
  createVoiceResult,
  extractVoiceCommand,
  normalizeTranscriptText,
  processTranscript,
} from './ninaVoice.fp';

describe('ninaVoice.fp', () => {
  it('normalizes extra whitespace in transcripts', () => {
    expect(normalizeTranscriptText('  Hey   Nina   check   leads  ')).toBe('Hey Nina check leads');
  });

  it('extracts commands prefixed with Nina wake words', () => {
    expect(extractVoiceCommand('Hey Nina send WhatsApp follow up')).toBe('send WhatsApp follow up');
    expect(extractVoiceCommand('نينا اعرضي العملاء')).toBe('اعرضي العملاء');
    expect(extractVoiceCommand('Hello world')).toBeNull();
  });

  it('returns typed result from processTranscript', () => {
    const res = processTranscript('  Ok Nina   open inbox  ', 'en-AE');
    expect(res.ok).toBe(true);
    expect(res.status).toBe('IDLE');
    expect(res.data?.normalized).toBe('Ok Nina open inbox');
    expect(res.data?.command).toBe('open inbox');
    expect(res.data?.language).toBe('en-AE');
  });

  it('creates typed error result when requested', () => {
    const res = createVoiceResult(false, 'ERROR', undefined, 'Mic denied');
    expect(res).toEqual({ ok: false, status: 'ERROR', error: 'Mic denied' });
  });
});
