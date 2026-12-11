import React from 'react';

const COMMON_EMOJIS = [
  '😀',
  '😂',
  '😍',
  '🥰',
  '😊',
  '🙏',
  '👍',
  '👏',
  '🔥',
  '🎉',
  '❤️',
  '💯',
  '✅',
  '✨',
  '🤝',
  '👌',
  '😎',
  '🤔',
  '😅',
  '😢',
  '🙌',
  '💼',
  '🏠',
  '📍',
];

interface Inbox3EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

export const Inbox3EmojiPicker: React.FC<Inbox3EmojiPickerProps> = ({ onSelect }) => {
  return (
    <div className="absolute bottom-14 start-3 z-30 w-64 rounded-xl bg-white dark:bg-[#233138] border border-slate-200 dark:border-[#2A3942] shadow-xl p-2.5">
      <div className="grid grid-cols-6 gap-1">
        {COMMON_EMOJIS.map(emoji => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSelect(emoji)}
            className="h-9 w-9 rounded-lg hover:bg-slate-100 dark:hover:bg-[#2A3942] flex items-center justify-center text-lg transition"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};
