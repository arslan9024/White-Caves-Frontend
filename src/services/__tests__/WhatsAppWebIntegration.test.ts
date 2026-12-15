import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import WhatsAppWebIntegration from '../WhatsAppWebIntegration';

const mockClientListeners: Record<string, (...args: unknown[]) => void> = {};
const mockClientInstance = {
  on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
    mockClientListeners[event] = cb;
  }),
  initialize: vi.fn().mockResolvedValue(undefined),
  destroy: vi.fn().mockResolvedValue(undefined),
  getChats: vi.fn().mockResolvedValue([
    {
      id: { _serialized: '971501234567@c.us' },
      name: 'Ahmed',
      isGroup: false,
      getUnreadCount: vi.fn().mockReturnValue(1),
      fetchMessages: vi.fn().mockResolvedValue([
        {
          id: { _serialized: 'msg-1' },
          body: 'Hello from Dubai Marina',
          fromMe: false,
          timestamp: Math.floor(Date.now() / 1000),
        },
      ]),
      timestamp: Math.floor(Date.now() / 1000),
      lastMessage: { body: 'Hello from Dubai Marina' },
    },
  ]),
  getChatById: vi.fn().mockResolvedValue({
    id: { _serialized: '971501234567@c.us' },
    name: 'Ahmed',
    isGroup: false,
    fetchMessages: vi.fn().mockResolvedValue([
      {
        id: { _serialized: 'msg-1' },
        body: 'Interested in 2BR Marina',
        fromMe: false,
        timestamp: Math.floor(Date.now() / 1000),
      },
    ]),
  }),
  sendMessage: vi.fn().mockResolvedValue({ id: { _serialized: 'sent-1' } }),
};

vi.mock('whatsapp-web.js', () => ({
  Client: vi.fn(function () {
    return mockClientInstance;
  }),
  LocalAuth: vi.fn(function () {
    return {};
  }),
}));

vi.mock('qrcode-terminal', () => ({
  default: { generate: vi.fn() },
  generate: vi.fn(),
}));

describe('WhatsAppWebIntegration', () => {
  let integration: InstanceType<typeof WhatsAppWebIntegration>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    Object.keys(mockClientListeners).forEach(k => delete mockClientListeners[k]);
    integration = new WhatsAppWebIntegration();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Connection & Status', () => {
    it('initializes connection and transitions to ready on ready event', async () => {
      const onReady = vi.fn();
      integration.on('onReady', onReady);

      await integration.initializeConnection();
      expect(mockClientInstance.initialize).toHaveBeenCalledTimes(1);

      mockClientListeners.ready?.();
      expect(integration.isReady).toBe(true);
      expect(onReady).toHaveBeenCalledTimes(1);
      expect(integration.getStatus().isReady).toBe(true);
    });

    it('returns auth status details', () => {
      const auth = integration.getAuthStatus();
      expect(auth).toHaveProperty('isAuthenticated', false);
      expect(auth).toHaveProperty('hasQRCode', false);
    });

    it('retries connection with exponential backoff', async () => {
      const initSpy = vi.spyOn(integration, 'initializeConnection').mockResolvedValue(true);
      const promise = integration.retryConnection();
      await vi.advanceTimersByTimeAsync(2000);
      const result = await promise;
      expect(initSpy).toHaveBeenCalledTimes(1);
      expect(result).toBe(true);
    });
  });

  describe('QR Code Generation', () => {
    it('stores QR code with 45s expiry and marks expired after 45s', async () => {
      const onQR = vi.fn();
      integration.on('onQR', onQR);
      await integration.initializeConnection();

      mockClientListeners.qr?.('mock-qr-payload');
      expect(onQR).toHaveBeenCalledWith(expect.objectContaining({ qrCode: 'mock-qr-payload' }));

      const activeQR = integration.getCurrentQRCode();
      expect(activeQR).toMatchObject({ qrCode: 'mock-qr-payload' });

      vi.advanceTimersByTime(46_000);
      const expiredQR = integration.getCurrentQRCode();
      expect(expiredQR).toBeNull();
    });
  });

  describe('Conversations & Messaging', () => {
    it('throws when getConversations is called before client is ready', async () => {
      await expect(integration.getConversations()).rejects.toThrow('WhatsApp client is not ready');
    });

    it('retrieves and searches conversations when ready', async () => {
      await integration.initializeConnection();
      mockClientListeners.ready?.();

      const conversations = await integration.getConversations({ daysBack: 7 });
      expect(conversations.length).toBe(1);

      const results = await integration.searchConversations('Marina');
      expect(results.length).toBe(1);

      const byId = await integration.getConversationById('971501234567@c.us');
      expect(byId).toBeDefined();
      expect(byId.messages.length).toBe(1);
    });

    it('sends message and formats phone numbers', async () => {
      await integration.initializeConnection();
      mockClientListeners.ready?.();

      const res = await integration.sendMessage('971501234567', 'Hello');
      expect(mockClientInstance.sendMessage).toHaveBeenCalled();
      expect(res).toBeDefined();
      expect(integration.formatPhoneNumber('971 50 123 4567')).toContain('971501234567');
    });
  });

  describe('Event Emission & Cleanup', () => {
    it('throws on unknown event name', () => {
      expect(() => integration.on('unknownEvent', vi.fn())).toThrow('Unknown event: unknownEvent');
    });

    it('disconnects cleanly and clears cache', async () => {
      await integration.initializeConnection();
      mockClientListeners.ready?.();
      await integration.disconnect();
      expect(mockClientInstance.destroy).toHaveBeenCalledTimes(1);
      expect(integration.isReady).toBe(false);
      integration.clearCache();
      expect(integration.conversationCache.size).toBe(0);
    });
  });
});
