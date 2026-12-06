// FILE: src/components/linda/leaves/LindaTemplatesLeaf.tsx
import React, { FC } from 'react';
import { FileText } from 'lucide-react';

const TEMPLATES = [
  { id: 'tpl-1', name: 'DH2 Viewing Confirmation', category: 'Pipeline', lang: 'EN / AR' },
  { id: 'tpl-2', name: '4-Cheque PDC Quote Summary', category: 'Leasing', lang: 'EN / AR' },
  { id: 'tpl-3', name: 'Ejari Document Checklist', category: 'Compliance', lang: 'EN / AR' },
];

export const LindaTemplatesLeaf: FC = () => (
  <div className="h-full overflow-y-auto bg-[#FFFFFF] p-6" data-testid="linda-templates-leaf">
    <h2 className="text-base font-bold text-[#0F172A]">WhatsApp Templates</h2>
    <p className="mb-4 text-xs text-slate-500">Approved bilingual response templates</p>
    <div className="grid gap-3 md:grid-cols-3">
      {TEMPLATES.map(t => (
        <div key={t.id} className="rounded-lg border border-slate-200 p-4">
          <FileText className="h-4 w-4 text-[#E31E24]" />
          <p className="mt-2 text-sm font-semibold text-[#0F172A]">{t.name}</p>
          <p className="mt-1 text-xs text-slate-500">{t.category} · {t.lang}</p>
        </div>
      ))}
    </div>
  </div>
);

export default LindaTemplatesLeaf;
