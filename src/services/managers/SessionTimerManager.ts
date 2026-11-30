/**
 * SessionTimerManager.ts — Stateful OOP Timer Manager for Takeover & Session Lifecycles
 * @compliance AEG-042 (<350 lines), Hybrid OOP Architecture
 */

export type SessionTimerCallback = (remainingMs: number, isExpired: boolean) => void;

export interface SessionTimerConfig {
  sessionId: string;
  durationMs: number;
  tickIntervalMs?: number;
  onTick?: SessionTimerCallback;
  onExpire?: (sessionId: string) => void;
}

export class SessionTimerManager {
  private static instance: SessionTimerManager | null = null;
  private timers: Map<
    string,
    {
      timerId: ReturnType<typeof setInterval>;
      expiresAt: number;
      config: SessionTimerConfig;
    }
  > = new Map();

  private constructor() {}

  public static getInstance(): SessionTimerManager {
    if (!SessionTimerManager.instance) {
      SessionTimerManager.instance = new SessionTimerManager();
    }
    return SessionTimerManager.instance;
  }

  public startTimer(config: SessionTimerConfig): void {
    this.clearTimer(config.sessionId);

    const expiresAt = Date.now() + config.durationMs;
    const interval = config.tickIntervalMs || 1000;

    const timerId = setInterval(() => {
      const remainingMs = Math.max(0, expiresAt - Date.now());
      const isExpired = remainingMs <= 0;

      if (config.onTick) {
        config.onTick(remainingMs, isExpired);
      }

      if (isExpired) {
        this.clearTimer(config.sessionId);
        if (config.onExpire) {
          config.onExpire(config.sessionId);
        }
      }
    }, interval);

    this.timers.set(config.sessionId, { timerId, expiresAt, config });
  }

  public getRemainingTime(sessionId: string): number {
    const entry = this.timers.get(sessionId);
    if (!entry) return 0;
    return Math.max(0, entry.expiresAt - Date.now());
  }

  public hasTimer(sessionId: string): boolean {
    return this.timers.has(sessionId);
  }

  public clearTimer(sessionId: string): void {
    const entry = this.timers.get(sessionId);
    if (entry) {
      clearInterval(entry.timerId);
      this.timers.delete(sessionId);
    }
  }

  public clearAllTimers(): void {
    this.timers.forEach(entry => clearInterval(entry.timerId));
    this.timers.clear();
  }
}

export const sessionTimerManager = SessionTimerManager.getInstance();
