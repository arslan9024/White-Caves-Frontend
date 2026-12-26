/**
 * Socket Client Manager (Stateful OOP)
 * Manages WebSocket/Socket.IO lifecycle, heartbeat, reconnects, and message event listeners.
 */

import { DEFAULT_SOCKET_URL, MAX_SOCKET_RECONNECT_ATTEMPTS } from './SocketClientManager.constants';

export type SocketStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';
export type SocketEventHandler<T = unknown> = (payload: T) => void;

export class SocketClientManager {
  private static instance: SocketClientManager | null = null;
  private socketUrl: string;
  private status: SocketStatus = 'DISCONNECTED';
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private handlers: Map<string, Set<SocketEventHandler>> = new Map();
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = MAX_SOCKET_RECONNECT_ATTEMPTS;

  private constructor(socketUrl: string = DEFAULT_SOCKET_URL) {
    this.socketUrl = socketUrl;
  }

  public static getInstance(url?: string): SocketClientManager {
    if (!SocketClientManager.instance) {
      SocketClientManager.instance = new SocketClientManager(url);
    }
    return SocketClientManager.instance;
  }

  public connect(): void {
    if (this.status === 'CONNECTED' || this.status === 'CONNECTING') return;

    this.status = 'CONNECTING';
    this.notifyStatusChange();

    try {
      this.ws = new WebSocket(this.socketUrl);

      this.ws.onopen = () => {
        this.status = 'CONNECTED';
        this.reconnectAttempts = 0;
        this.notifyStatusChange();
      };

      this.ws.onmessage = event => {
        try {
          const parsed = JSON.parse(event.data as string);
          if (parsed?.event) {
            this.emit(parsed.event, parsed.data);
          }
        } catch {
          // Ignored raw ping or non-json message
        }
      };

      this.ws.onclose = () => {
        this.status = 'DISCONNECTED';
        this.notifyStatusChange();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.status = 'ERROR';
        this.notifyStatusChange();
      };
    } catch {
      this.status = 'ERROR';
      this.notifyStatusChange();
      this.scheduleReconnect();
    }
  }

  public disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.status = 'DISCONNECTED';
    this.notifyStatusChange();
  }

  public getStatus(): SocketStatus {
    return this.status;
  }

  public on(event: string, handler: SocketEventHandler): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);
    return () => this.off(event, handler);
  }

  public off(event: string, handler: SocketEventHandler): void {
    this.handlers.get(event)?.delete(handler);
  }

  public emit(event: string, data: unknown): void {
    const eventHandlers = this.handlers.get(event);
    if (eventHandlers) {
      eventHandlers.forEach(h => {
        try {
          h(data);
        } catch (e) {
          console.error(`[SocketClientManager] Error in handler for event: ${event}`, e);
        }
      });
    }
  }

  public send(event: string, data: unknown): boolean {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ event, data, timestamp: Date.now() }));
      return true;
    }
    return false;
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    this.reconnectAttempts++;
    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 15000);
    this.reconnectTimer = window.setTimeout(() => this.connect(), delay);
  }

  private notifyStatusChange(): void {
    this.emit('status_change', { status: this.status });
  }
}
