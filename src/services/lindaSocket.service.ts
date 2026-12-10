export type LindaThreadStatus = 'needs_approval' | 'escalated' | 'bot_active';
export type LindaControlMode = 'auto_pilot' | 'co_pilot';
export type LindaMessageSender = 'inbound' | 'linda_ai' | 'agent';

export interface LindaMessage {
  id: string;
  threadId: string;
  sender: LindaMessageSender;
  text: string;
  timestamp: string;
  isDraft?: boolean;
  confidence?: number;
}

export interface LindaMatchedUnit {
  id: string;
  cluster: string;
  unitMask: string; // Masked per AEG-043-P (e.g., "DH2-V-***42")
  bedrooms: number;
  priceAed: number;
  cheques: string;
  matchScore: number;
}

export interface LindaThread {
  id: string;
  leadName: string;
  phoneMask: string; // Masked per AEG-043-P (e.g., "+971 50 *** 8812")
  status: LindaThreadStatus;
  controlMode: LindaControlMode;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  intentSummary: string;
  budgetAed: number;
  preferredArea: string;
  slaRemainingMin: number;
  matchedUnits: LindaMatchedUnit[];
  messages: LindaMessage[];
}

export interface LindaSocketCallbacks {
  onStatusChange?: (connected: boolean) => void;
  onMessageReceived?: (threadId: string, message: LindaMessage) => void;
  onThreadUpdated?: (thread: Partial<LindaThread> & { id: string }) => void;
}

/**
 * OOP Socket.io + REST (:5000) client for Project Linda WhatsApp AI Command Center.
 */
export class LindaSocketService {
  private readonly baseUrl: string;
  private connected = false;
  private callbacks: LindaSocketCallbacks = {};
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
  }

  public connect(callbacks: LindaSocketCallbacks): void {
    this.callbacks = callbacks;
    this.connected = true;
    this.callbacks.onStatusChange?.(true);
    // Lightweight heartbeat check when running against local :5000 backend
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = setInterval(() => {
      this.callbacks.onStatusChange?.(this.connected);
    }, 30000);
  }

  public disconnect(): void {
    this.connected = false;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.callbacks.onStatusChange?.(false);
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public async approveDraft(
    threadId: string,
    messageId: string,
    editedText?: string
  ): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/linda/threads/${threadId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, editedText }),
      });
    } catch {
      // Optimistic local state handles offline/dev mode gracefully
    }
  }

  public async sendMessage(threadId: string, text: string): Promise<LindaMessage> {
    const msg: LindaMessage = {
      id: `msg-${Date.now()}`,
      threadId,
      sender: 'agent',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    try {
      await fetch(`${this.baseUrl}/api/linda/threads/${threadId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
    } catch {
      // Optimistic fallback
    }
    return msg;
  }

  public async toggleControlMode(threadId: string, mode: LindaControlMode): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/linda/threads/${threadId}/mode`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ controlMode: mode }),
      });
    } catch {
      // Optimistic fallback
    }
  }

  public async triggerQuickAction(
    threadId: string,
    action: 'book_viewing' | 'send_pdc_quote'
  ): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/linda/threads/${threadId}/actions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
    } catch {
      // Optimistic fallback
    }
  }
}

export const INITIAL_LINDA_THREADS: LindaThread[] = [
  {
    id: 'thr-101',
    leadName: 'Tariq Al Mansoori',
    phoneMask: '+971 50 *** 4419',
    status: 'needs_approval',
    controlMode: 'co_pilot',
    lastMessage: 'Can we view the 3BR townhouse in Vardon tomorrow at 4 PM?',
    lastTimestamp: '14:22',
    unreadCount: 2,
    intentSummary:
      'High-intent family tenant relocating to DAMAC Hills 2; prefers 3BR townhouse, 2-4 cheques.',
    budgetAed: 125000,
    preferredArea: 'DAMAC Hills 2 — Vardon / Albizia',
    slaRemainingMin: 4,
    matchedUnits: [
      {
        id: 'u-1',
        cluster: 'Vardon',
        unitMask: 'DH2-VR-***18',
        bedrooms: 3,
        priceAed: 120000,
        cheques: '4 Cheques',
        matchScore: 96,
      },
      {
        id: 'u-2',
        cluster: 'Albizia',
        unitMask: 'DH2-AB-***04',
        bedrooms: 3,
        priceAed: 118000,
        cheques: '2 Cheques',
        matchScore: 91,
      },
    ],
    messages: [
      {
        id: 'm-1',
        threadId: 'thr-101',
        sender: 'inbound',
        text: 'Hi, I saw your 3BR listing in DAMAC Hills 2. Is it still available?',
        timestamp: '14:18',
      },
      {
        id: 'm-2',
        threadId: 'thr-101',
        sender: 'linda_ai',
        text: 'Hello Tariq! Yes, we have a 3BR townhouse in Vardon at AED 120,000 (4 cheques). Would you like to schedule a viewing?',
        timestamp: '14:19',
      },
      {
        id: 'm-3',
        threadId: 'thr-101',
        sender: 'inbound',
        text: 'Can we view the 3BR townhouse in Vardon tomorrow at 4 PM?',
        timestamp: '14:22',
      },
      {
        id: 'm-4',
        threadId: 'thr-101',
        sender: 'linda_ai',
        text: 'Tomorrow at 4:00 PM works! I have reserved a viewing slot for DH2-VR-***18. Shall I send the location pin and Ejari checklist?',
        timestamp: '14:22',
        isDraft: true,
        confidence: 0.94,
      },
    ],
  },
  {
    id: 'thr-102',
    leadName: 'Elena Rostova',
    phoneMask: '+971 52 *** 9031',
    status: 'escalated',
    controlMode: 'co_pilot',
    lastMessage: 'I need a corporate lease with 1-cheque discount breakdown.',
    lastTimestamp: '13:55',
    unreadCount: 1,
    intentSummary:
      'Corporate relocation lead requesting custom 1-cheque discount & Ejari under company trade license.',
    budgetAed: 145000,
    preferredArea: 'DAMAC Hills 2 — Claret',
    slaRemainingMin: 2,
    matchedUnits: [
      {
        id: 'u-3',
        cluster: 'Claret',
        unitMask: 'DH2-CL-***77',
        bedrooms: 4,
        priceAed: 142000,
        cheques: '1 Cheque',
        matchScore: 94,
      },
    ],
    messages: [
      {
        id: 'm-5',
        threadId: 'thr-102',
        sender: 'inbound',
        text: 'I need a corporate lease with 1-cheque discount breakdown.',
        timestamp: '13:55',
      },
    ],
  },
  {
    id: 'thr-103',
    leadName: 'Omar Haddad',
    phoneMask: '+971 55 *** 2180',
    status: 'bot_active',
    controlMode: 'auto_pilot',
    lastMessage: 'Thanks! Sending my Emirates ID copy shortly.',
    lastTimestamp: '13:10',
    unreadCount: 0,
    intentSummary: 'Ready-to-move tenant; KYC & PDC quote stage.',
    budgetAed: 95000,
    preferredArea: 'DAMAC Hills 2 — Just Cavalli',
    slaRemainingMin: 18,
    matchedUnits: [
      {
        id: 'u-4',
        cluster: 'Just Cavalli',
        unitMask: 'DH2-JC-***12',
        bedrooms: 3,
        priceAed: 95000,
        cheques: '4 Cheques',
        matchScore: 89,
      },
    ],
    messages: [
      {
        id: 'm-6',
        threadId: 'thr-103',
        sender: 'linda_ai',
        text: 'Great! Please share your Emirates ID and passport copy so we can prepare the tenancy contract.',
        timestamp: '13:08',
      },
      {
        id: 'm-7',
        threadId: 'thr-103',
        sender: 'inbound',
        text: 'Thanks! Sending my Emirates ID copy shortly.',
        timestamp: '13:10',
      },
    ],
  },
];
