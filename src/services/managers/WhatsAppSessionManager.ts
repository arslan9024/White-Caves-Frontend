/**
 * WhatsApp Session Manager (Stateful OOP)
 * Tracks live session states, pairing countdowns, and the strict 30-minute human-takeover timer.
 */

export interface ActiveSession {
  sessionId: string;
  phoneNumber: string;
  paired: boolean;
  humanTakeoverActive: boolean;
  takeoverExpiresAt: number | null;
  lastMessageTimestamp: number;
}

export class WhatsAppSessionManager {
  private static instance: WhatsAppSessionManager | null = null;
  private sessions: Map<string, ActiveSession> = new Map();
  private takeoverTimers: Map<string, number> = new Map();
  private readonly takeoverDurationMs = 30 * 60 * 1000; // 30 minutes

  private constructor() {}

  public static getInstance(): WhatsAppSessionManager {
    if (!WhatsAppSessionManager.instance) {
      WhatsAppSessionManager.instance = new WhatsAppSessionManager();
    }
    return WhatsAppSessionManager.instance;
  }

  public registerSession(sessionId: string, phoneNumber: string, paired = false): ActiveSession {
    const existing = this.sessions.get(sessionId);
    if (existing) {
      existing.phoneNumber = phoneNumber;
      existing.paired = paired;
      return existing;
    }

    const session: ActiveSession = {
      sessionId,
      phoneNumber,
      paired,
      humanTakeoverActive: false,
      takeoverExpiresAt: null,
      lastMessageTimestamp: Date.now(),
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  public getSession(sessionId: string): ActiveSession | undefined {
    return this.sessions.get(sessionId);
  }

  public listSessions(): ActiveSession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Activates Human Takeover with an automatic 30-minute release timer.
   */
  public activateHumanTakeover(sessionId: string, onExpired?: () => void): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    // Clear any existing timer
    const existingTimer = this.takeoverTimers.get(sessionId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      this.takeoverTimers.delete(sessionId);
    }

    session.humanTakeoverActive = true;
    session.takeoverExpiresAt = Date.now() + this.takeoverDurationMs;

    const timer = window.setTimeout(() => {
      this.releaseHumanTakeover(sessionId);
      if (onExpired) onExpired();
    }, this.takeoverDurationMs);

    this.takeoverTimers.set(sessionId, timer);
    return true;
  }

  /**
   * Releases human takeover and hands control back to Linda Bot.
   */
  public releaseHumanTakeover(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const timer = this.takeoverTimers.get(sessionId);
    if (timer) {
      clearTimeout(timer);
      this.takeoverTimers.delete(sessionId);
    }

    session.humanTakeoverActive = false;
    session.takeoverExpiresAt = null;
    return true;
  }

  public updateActivity(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastMessageTimestamp = Date.now();
    }
  }

  public removeSession(sessionId: string): void {
    this.releaseHumanTakeover(sessionId);
    this.sessions.delete(sessionId);
  }
}
