export type Inbox3Filter = 'all' | 'unread' | 'groups' | 'contacts';

export interface Inbox3PendingAttachment {
  file: File;
  previewUrl: string | null;
  kind: 'image' | 'video' | 'audio' | 'document';
}

export interface Inbox3Status {
  connectionState: 'CONNECTED' | 'QR_REQUIRED' | 'SYNCING' | 'DISCONNECTED';
  phoneNumber: string | null;
  pushname: string | null;
  platform: string | null;
  qrCode: string | null;
}

export interface Inbox3Chat {
  id: string;
  name: string;
  phone: string | null;
  isGroup: boolean;
  unreadCount: number;
  timestamp: number;
  pinned: boolean;
  archived: boolean;
  lastMessagePreview: string;
  lastMessageFromMe: boolean;
  lastMessageAck: 0 | 1 | 2 | 3 | 4;
}

export interface Inbox3Message {
  id: string;
  chatId: string;
  from: string;
  to: string;
  author: string | null;
  fromMe: boolean;
  body: string;
  timestamp: number;
  ack: 0 | 1 | 2 | 3 | 4;
  ackLabel: 'pending' | 'sent' | 'delivered' | 'read' | 'played';
  hasQuotedMsg: boolean;
  quotedMsg: {
    id: string;
    body: string;
    author: string | null;
    fromMe: boolean;
  } | null;
  media: {
    hasMedia: boolean;
    type: string;
    mimetype: string | null;
    filename: string | null;
    filesize: number | null;
    duration: number | null;
  };
  reactions?: { emoji: string; fromMe: boolean }[];
  isOptimistic?: boolean;
  clientTempId?: string;
}
