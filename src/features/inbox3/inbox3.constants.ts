export const INBOX3_ENDPOINTS = {
  MASTER_STATUS: '/api/whatsapp/master/status',
  MASTER_CHATS: '/api/whatsapp/master/chats',
  MASTER_SEND: '/api/whatsapp/master/send',
  MASTER_REACT: '/api/whatsapp/master/react',
  MASTER_MEDIA_PREFIX: '/api/whatsapp/master/media',
  MASTER_MESSAGES_PREFIX: '/api/whatsapp/master/messages',
  DRAFTS: '/api/inbox3/drafts',
  LINDA_ROUTE_VIEWING: '/api/linda/inbound/route-viewing',
} as const;

export const INBOX3_TIMING = {
  STATUS_STALE_TIME_MS: 15_000,
  CHATS_STALE_TIME_MS: 10_000,
  MESSAGES_STALE_TIME_MS: 10_000,
  DRAFTS_STALE_TIME_MS: 10_000,
  VOICE_TICK_MS: 1_000,
  SOCKET_CLOCK_TICK_MS: 30_000,
  BOT_MUTE_DURATION_MS: 30 * 60 * 1000,
} as const;

export const INBOX3_LIMITS = {
  INITIAL_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 500,
  PAGE_STEP: 50,
} as const;

export const INBOX3_QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'] as const;
