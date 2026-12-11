import React from 'react';
import type { Inbox3Strings } from './inbox3.i18n';

interface Inbox3EmptyStateProps {
  strings: Inbox3Strings;
}

export const Inbox3EmptyState: React.FC<Inbox3EmptyStateProps> = ({ strings }) => (
  <main className="flex-1 flex flex-col items-center justify-center bg-[#EFEAE2] dark:bg-[#0B141A] text-center p-6">
    <div className="max-w-md space-y-2.5">
      <div className="mx-auto w-14 h-14 rounded-full bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#25D366] flex items-center justify-center font-bold text-lg">
        WA
      </div>
      <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
        {strings.emptyTitle}
      </h2>
      <p className="text-xs text-slate-500 dark:text-slate-400">{strings.emptySubtitle}</p>
    </div>
  </main>
);
