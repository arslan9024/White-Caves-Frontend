export interface Inbox3Strings {
  chatsTitle: string;
  searchPlaceholder: string;
  filterAll: string;
  filterUnread: string;
  filterGroups: string;
  filterContacts: string;
  noChats: string;
  youPrefix: string;
  yesterday: string;
  today: string;
  emptyTitle: string;
  emptySubtitle: string;
  whatsappGroup: string;
  whatsappContact: string;
  searchInChat: string;
  noMatches: string;
  replyingTo: string;
  typeMessage: string;
  emojiTitle: string;
  attachTitle: string;
  sendTitle: string;
  replyAction: string;
  syncTitle: string;
  mediaAttachment: string;
  unreadMessages: string;
  scrollToBottom: string;
  recordVoice: string;
  stopRecording: string;
  cancelRecording: string;
  forwardAction: string;
  forwardTo: string;
  reactAction: string;
  pendingStatus: string;
  loadMoreChats: string;
  loadMoreMessages: string;
  loadingMore: string;
}

const EN_STRINGS: Inbox3Strings = {
  chatsTitle: 'Chats',
  searchPlaceholder: 'Search or start new chat',
  filterAll: 'All',
  filterUnread: 'Unread',
  filterGroups: 'Groups',
  filterContacts: 'Contacts',
  noChats: 'No chats found in LocalAuth session.',
  youPrefix: 'You',
  yesterday: 'Yesterday',
  today: 'Today',
  emptyTitle: 'WhatsApp Web · LocalAuth',
  emptySubtitle: 'Select a conversation from the left rail to view live messages and reply.',
  whatsappGroup: 'WhatsApp Group',
  whatsappContact: 'WhatsApp Contact',
  searchInChat: 'Search in chat...',
  noMatches: 'No matching messages',
  replyingTo: 'Replying to',
  typeMessage: 'Type a message',
  emojiTitle: 'Emoji',
  attachTitle: 'Attach file',
  sendTitle: 'Send message',
  replyAction: 'Reply',
  syncTitle: 'Sync LocalAuth Chats',
  mediaAttachment: 'Media Attachment',
  unreadMessages: 'unread messages',
  scrollToBottom: 'Scroll to bottom',
  recordVoice: 'Record voice note',
  stopRecording: 'Stop & send',
  cancelRecording: 'Cancel',
  forwardAction: 'Forward',
  forwardTo: 'Forward to...',
  reactAction: 'React',
  pendingStatus: 'Sending...',
  loadMoreChats: 'Sync more chats',
  loadMoreMessages: 'Load older messages',
  loadingMore: 'Loading...',
};

const AR_STRINGS: Inbox3Strings = {
  chatsTitle: 'الدردشات',
  searchPlaceholder: 'ابحث أو ابدأ دردشة جديدة',
  filterAll: 'الكل',
  filterUnread: 'غير مقروءة',
  filterGroups: 'المجموعات',
  filterContacts: 'جهات الاتصال',
  noChats: 'لا توجد دردشات في جلسة LocalAuth.',
  youPrefix: 'أنت',
  yesterday: 'أمس',
  today: 'اليوم',
  emptyTitle: 'واتساب ويب · LocalAuth',
  emptySubtitle: 'اختر محادثة من القائمة الجانبية لعرض الرسائل المباشرة والرد.',
  whatsappGroup: 'مجموعة واتساب',
  whatsappContact: 'جهة اتصال واتساب',
  searchInChat: 'ابحث في المحادثة...',
  noMatches: 'لا توجد رسائل مطابقة',
  replyingTo: 'الرد على',
  typeMessage: 'اكتب رسالة',
  emojiTitle: 'رموز تعبيرية',
  attachTitle: 'إرفاق ملف',
  sendTitle: 'إرسال',
  replyAction: 'رد',
  syncTitle: 'مزامنة الدردشات',
  mediaAttachment: 'مرفق وسائط',
  unreadMessages: 'رسائل غير مقروءة',
  scrollToBottom: 'التمرير للأسفل',
  recordVoice: 'تسجيل رسالة صوتية',
  stopRecording: 'إيقاف وإرسال',
  cancelRecording: 'إلغاء',
  forwardAction: 'إعادة توجيه',
  forwardTo: 'إعادة توجيه إلى...',
  reactAction: 'تفاعل',
  pendingStatus: 'جاري الإرسال...',
  loadMoreChats: 'مزامنة المزيد من الدردشات',
  loadMoreMessages: 'تحميل رسائل أقدم',
  loadingMore: 'جاري التحميل...',
};

export function getInbox3Strings(language: string): Inbox3Strings {
  return language === 'ar' ? AR_STRINGS : EN_STRINGS;
}
