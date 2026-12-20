/**
 * Socket Service — White Caves Frontend Real-time Client
 *
 * Singleton Socket.io-client that connects to the White Caves server.
 * Provides strongly-typed event subscriptions for Meta, Linda, CRM, and Agent events,
 * plus in-place JWT auth token synchronization via socketAuthSync.
 */

import { io, Socket } from 'socket.io-client';
import { resolveSocketUrl } from '../config/socketConfig';
import {
  clearAllStoredAuthTokens,
  getActiveSocketAuthToken,
  registerSocketServiceAuthHandler,
  subscribeSocketAuthToken,
  syncSocketAuthToken,
} from './socketAuthSync';
import type {
  AgentPresencePayload,
  ClientToServerEvents,
  ConversationUpdatedPayload,
  CrmNotificationPayload,
  LeadUpdatedPayload,
  LindaCampaignTelemetryPayload,
  LindaConnectionStatePayload,
  LindaHotLeadEscalationPayload,
  LindaMessagePayload,
  MetaMessagePayload,
  MetaStatusPayload,
  ServerToClientEvents,
  SocketStatus,
  StatusListener,
} from './socketPayloads.types';

export type {
  AgentPresencePayload,
  ConversationUpdatedPayload,
  CrmNotificationPayload,
  LeadUpdatedPayload,
  LindaCampaignTelemetryPayload,
  LindaConnectionStatePayload,
  LindaHotLeadEscalationPayload,
  LindaMessagePayload,
  MetaMessagePayload,
  MetaStatusPayload,
  SocketStatus,
};

export {
  clearAllStoredAuthTokens,
  getActiveSocketAuthToken,
  subscribeSocketAuthToken,
  syncSocketAuthToken,
};

class SocketService {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;
  private status: SocketStatus = 'disconnected';
  private statusListeners: StatusListener[] = [];

  connect(token: string): void {
    if (this.socket?.connected) return;

    this.setStatus('connecting');
    const serverUrl = resolveSocketUrl();

    this.socket = io(serverUrl, {
      auth: { token },
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 30_000,
      timeout: 20_000,
    }) as Socket<ServerToClientEvents, ClientToServerEvents>;

    this.socket.on('connect', () => {
      this.setStatus('connected');
    });

    this.socket.on('disconnect', () => {
      this.setStatus('disconnected');
    });

    this.socket.on('connect_error', (err: Error) => {
      console.warn('[SocketService] Connection error:', err.message);
      this.setStatus('error');
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.setStatus('disconnected');
  }

  applyAuthToken(token: string | null): void {
    if (!this.socket) return;
    this.socket.auth = token ? { token } : {};
    this.socket.disconnect();
    if (token) {
      this.socket.connect?.();
    } else {
      this.setStatus('disconnected');
    }
  }

  syncSocketAuthToken(token: string | null): void {
    syncSocketAuthToken(token);
  }

  onMetaMessage(handler: (payload: MetaMessagePayload) => void): () => void {
    this.socket?.on('whatsapp:meta:message', handler);
    return () => this.socket?.off('whatsapp:meta:message', handler);
  }

  onMetaStatus(handler: (payload: MetaStatusPayload) => void): () => void {
    this.socket?.on('whatsapp:meta:status', handler);
    return () => this.socket?.off('whatsapp:meta:status', handler);
  }

  onLindaMessage(handler: (payload: LindaMessagePayload) => void): () => void {
    this.socket?.on('whatsapp:linda:message', handler);
    return () => this.socket?.off('whatsapp:linda:message', handler);
  }

  onLindaCampaignTelemetry(handler: (payload: LindaCampaignTelemetryPayload) => void): () => void {
    this.socket?.on('whatsapp:linda:campaign', handler);
    return () => this.socket?.off('whatsapp:linda:campaign', handler);
  }

  onLindaHotLead(handler: (payload: LindaHotLeadEscalationPayload) => void): () => void {
    this.socket?.on('whatsapp:linda:hot_lead', handler);
    return () => this.socket?.off('whatsapp:linda:hot_lead', handler);
  }

  onLindaConnectionState(handler: (payload: LindaConnectionStatePayload) => void): () => void {
    this.socket?.on('whatsapp:linda:connection_state', handler);
    return () => this.socket?.off('whatsapp:linda:connection_state', handler);
  }

  onNotification(handler: (payload: CrmNotificationPayload) => void): () => void {
    this.socket?.on('notification:new', handler);
    return () => this.socket?.off('notification:new', handler);
  }

  onLeadUpdated(handler: (payload: LeadUpdatedPayload) => void): () => void {
    this.socket?.on('lead:updated', handler);
    return () => this.socket?.off('lead:updated', handler);
  }

  onConversationUpdated(handler: (payload: ConversationUpdatedPayload) => void): () => void {
    this.socket?.on('conversation:updated', handler);
    return () => this.socket?.off('conversation:updated', handler);
  }

  onAgentPresence(handler: (payload: AgentPresencePayload) => void): () => void {
    this.socket?.on('agent:presence', handler);
    return () => this.socket?.off('agent:presence', handler);
  }

  getStatus(): SocketStatus {
    return this.status;
  }

  onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.push(listener);
    return () => {
      this.statusListeners = this.statusListeners.filter(l => l !== listener);
    };
  }

  private setStatus(status: SocketStatus): void {
    if (this.status !== status) {
      this.status = status;
      this.statusListeners.forEach(l => l(status));
    }
  }

  isConnected(): boolean {
    return this.status === 'connected';
  }
}

const socketService = new SocketService();
registerSocketServiceAuthHandler(token => socketService.applyAuthToken(token));
export default socketService;
