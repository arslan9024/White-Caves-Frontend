import React, { useContext, useState } from 'react';
import { Radio, ShieldAlert, FileCheck2, Activity, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import CurrencyContext from '../../../context/CurrencyContext';
import { INITIAL_AUDIT, INITIAL_FLEET, INITIAL_GATES } from './whatsAppFleetGateAudit.data';
import type { AuditEntry, FleetNode, GateCheck } from './whatsAppFleetGateAudit.types';

export type { AuditEntry, FleetNode, GateCheck };

export const WhatsAppFleetGateAuditWidget: React.FC = () => {
  const { language } = useLanguage();
  const currencyCtx = useContext(CurrencyContext);
  const formatPrice = currencyCtx?.formatPrice ?? ((val: number) => `AED ${val}`);
  const isRtl = language === 'ar';

  const [fleet] = useState<FleetNode[]>(INITIAL_FLEET);
  const [gates] = useState<GateCheck[]>(INITIAL_GATES);
  const [audit, setAudit] = useState<AuditEntry[]>(INITIAL_AUDIT);

  const handleRefreshAudit = () => {
    setAudit(prev => [
      {
        id: `aud-${Date.now()}`,
        actor: 'SQD-04-1-01-1',
        action: isRtl ? 'تحديث فحص الأسطول والبوابات' : 'Manual Fleet & Gate telemetry sync',
        timestamp: new Date().toTimeString().slice(0, 8),
      },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="whatsapp-fleet-gate-audit-widget"
      className="grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-900 dark:text-white"
    >
      {/* Fleet Widget */}
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Radio size={18} className="text-[#EF4444]" />
          <h4 className="m-0 text-[0.95rem] font-bold">
            {isRtl ? 'أسطول واتساب المباشر' : 'Live WhatsApp Fleet'}
          </h4>
        </div>
        <div className="flex flex-col gap-2">
          {fleet.map(node => (
            <div
              key={node.id}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 flex justify-between items-center text-[0.8rem]"
            >
              <div>
                <div className="font-bold">{node.label}</div>
                <div className="text-slate-600 dark:text-slate-400">
                  {isRtl ? 'الميزانية:' : 'Budget:'} {formatPrice(node.dailyBudgetAed)}
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md font-bold text-[0.7rem] text-white ${
                  node.status === 'ONLINE' ? 'bg-[#0F172A]' : 'bg-[#EF4444]'
                }`}
              >
                {node.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gate Widget */}
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <ShieldAlert size={18} className="text-[#EF4444]" />
          <h4 className="m-0 text-[0.95rem] font-bold">
            {isRtl ? 'بوابات الامتثال' : 'Statutory & Safety Gates'}
          </h4>
        </div>
        <div className="flex flex-col gap-2">
          {gates.map(gate => (
            <div
              key={gate.id}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 flex justify-between items-center text-[0.8rem]"
            >
              <span>{isRtl ? gate.nameAr : gate.nameEn}</span>
              <FileCheck2
                size={16}
                className={gate.passed ? 'text-emerald-500' : 'text-[#EF4444]'}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Audit Widget */}
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-xl p-4">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-[#EF4444]" />
            <h4 className="m-0 text-[0.95rem] font-bold">
              {isRtl ? 'سجل التدقيق' : 'Live Audit Trail'}
            </h4>
          </div>
          <button
            type="button"
            onClick={handleRefreshAudit}
            aria-label="Sync Audit"
            className="bg-transparent border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-900 dark:text-white cursor-pointer inline-flex items-center gap-1 text-xs"
          >
            <RefreshCw size={13} />
            {isRtl ? 'تحديث' : 'Sync'}
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          {audit.map(entry => (
            <div
              key={entry.id}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-[0.78rem]"
            >
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <strong>{entry.actor}</strong>
                <span>{entry.timestamp}</span>
              </div>
              <div className="mt-0.5">{entry.action}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WhatsAppFleetGateAuditWidget;
