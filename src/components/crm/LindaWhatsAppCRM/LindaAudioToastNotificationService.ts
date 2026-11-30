/**
 * LindaAudioToastNotificationService.ts
 * Browser audio chime and toast notification service for Linda WhatsApp CRM.
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042).
 */

class LindaAudioToastNotificationService {
  private soundEnabled: boolean = true;
  private toastEnabled: boolean = true;
  private audioCtx: AudioContext | null = null;

  constructor() {
    try {
      const storedSound = localStorage.getItem('linda_sound_enabled');
      if (storedSound !== null) {
        this.soundEnabled = storedSound === 'true';
      }
      const storedToast = localStorage.getItem('linda_toast_enabled');
      if (storedToast !== null) {
        this.toastEnabled = storedToast === 'true';
      }
    } catch {
      // LocalStorage fallback for memory environments
    }
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  public isToastEnabled(): boolean {
    return this.toastEnabled;
  }

  public setSoundEnabled(val: boolean): void {
    this.soundEnabled = val;
    try {
      localStorage.setItem('linda_sound_enabled', String(val));
    } catch {
      // LocalStorage fallback
    }
  }

  public setToastEnabled(val: boolean): void {
    this.toastEnabled = val;
    try {
      localStorage.setItem('linda_toast_enabled', String(val));
    } catch {
      // LocalStorage fallback
    }
  }

  /**
   * Synthesize an authentic gentle incoming WhatsApp notification chime via Web Audio API
   */
  public playInboundChime(): void {
    if (!this.soundEnabled) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;

      if (!this.audioCtx || this.audioCtx.state === 'closed') {
        this.audioCtx = new AudioCtxClass();
      }

      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;

      // Note 1: High frequency pleasant sine tone
      const osc1 = this.audioCtx.createOscillator();
      const gain1 = this.audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now); // A5
      osc1.frequency.exponentialRampToValueAtTime(1174.66, now + 0.12); // D6
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc1.connect(gain1);
      gain1.connect(this.audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.25);

      // Note 2: Harmonizing chime
      const osc2 = this.audioCtx.createOscillator();
      const gain2 = this.audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1318.51, now + 0.08); // E6
      gain2.gain.setValueAtTime(0.08, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc2.connect(gain2);
      gain2.connect(this.audioCtx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.35);
    } catch {
      // Audio playback failed or blocked by autoplay policy
    }
  }
}

export const lindaAudioToast = new LindaAudioToastNotificationService();
export default lindaAudioToast;
