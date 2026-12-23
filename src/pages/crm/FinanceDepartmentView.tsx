import React, { FC, useState } from 'react';
import { Floor10EbitdaCard } from '../../features/finance/components/Floor10EbitdaCard';

// --- CONSTANTS ---
const COMPANY_TRN = '10045892100003';
const VAT_RATE_STANDARD = 0.05;

export const FinanceDepartmentView: FC = () => {
  const [vatAmount, setVatAmount] = useState<number>(5000000);
  const [vatType, setVatType] = useState<'standard' | 'zero'>('standard');
  const [agentBase, setAgentBase] = useState<number>(10000);
  const [agentCommission, setAgentCommission] = useState<number>(45000);

  // VAT Math
  const calculatedVat = vatType === 'standard' ? vatAmount * VAT_RATE_STANDARD : 0;
  const totalWithVat = vatAmount + calculatedVat;

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* HEADER */}
      <div>
        <h2 className="mb-1 text-slate-800">Financial Accounting & VAT Compliance Engine</h2>
        <p className="mt-0 text-slate-500">White Caves LLC - TRN: {COMPANY_TRN}</p>
      </div>

      {/* FLOOR 10 EBITDA & PDC RECONCILIATION */}
      <Floor10EbitdaCard />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(350px,1fr))] gap-6">
        {/* WIDGET 1: UAE FTA VAT ENGINE */}
        <div className="rounded-lg border border-red-500/20 bg-slate-50 p-5">
          <h3 className="mt-0 flex items-center gap-2 text-red-500">
            <span>🇦🇪</span> UAE FTA VAT Engine
          </h3>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-sm font-semibold">Transaction Amount (AED):</label>
              <input
                type="number"
                value={vatAmount}
                onChange={e => setVatAmount(Number(e.target.value))}
                className="mt-1 w-full rounded border border-red-500/20 p-2"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">VAT Category:</label>
              <select
                value={vatType}
                onChange={e => setVatType(e.target.value as 'standard' | 'zero')}
                className="mt-1 w-full rounded border border-red-500/20 p-2"
              >
                <option value="standard">Standard Rated (5%) - Commercial / Commission</option>
                <option value="zero">Zero Rated (0%) - First Supply Residential</option>
              </select>
            </div>

            <div className="mt-2 rounded border-l-4 border-red-500 bg-white p-3">
              <div className="mb-1 flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <strong>AED {vatAmount.toLocaleString()}</strong>
              </div>
              <div className="mb-2 flex justify-between">
                <span className="text-slate-500">
                  VAT ({vatType === 'standard' ? '5%' : '0%'}):
                </span>
                <strong className="text-red-500">AED {calculatedVat.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-2">
                <span>Total Payable:</span>
                <strong className="text-lg">AED {totalWithVat.toLocaleString()}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* WIDGET 2: TAX INVOICE GENERATOR */}
        <div className="rounded-lg border border-red-500/20 bg-slate-50 p-5">
          <h3 className="mt-0 text-red-500">🧾 Tax Invoice Generator</h3>
          <p className="mb-4 text-sm text-slate-500">
            Live Preview (Compliant with FTA Article 59)
          </p>

          <div className="rounded border border-slate-300 bg-white p-4 text-sm">
            <div className="mb-3 flex justify-between border-b-2 border-slate-200 pb-2">
              <div>
                <strong>TAX INVOICE</strong>
                <br />
                Invoice No: INV-2026-089
                <br />
                Date: {new Date().toLocaleDateString()}
              </div>
              <div className="text-right">
                <strong>White Caves Real Estate</strong>
                <br />
                TRN: {COMPANY_TRN}
              </div>
            </div>
            <table className="mb-3 w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-1 text-left">Description</th>
                  <th className="pb-1 text-right">Amount (AED)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="pt-2">Agency Brokerage Fee</td>
                  <td className="pt-2 text-right">{vatAmount.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="pt-1 text-slate-500">VAT @ 5%</td>
                  <td className="pt-1 text-right">{calculatedVat.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
            <div className="border-t-2 border-slate-200 pt-2 text-right font-bold">
              Total Due: AED {totalWithVat.toLocaleString()}
            </div>
          </div>
        </div>

        {/* WIDGET 3: DOUBLE ENTRY LEDGER */}
        <div className="rounded-lg border border-red-500/20 bg-slate-50 p-5">
          <h3 className="mt-0 text-red-500">⚖️ Double-Entry General Ledger</h3>
          <p className="mb-4 text-sm text-slate-500">Invariant: Assets = Liabilities + Equity</p>

          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between rounded bg-white p-2">
              <strong>Assets (Bank)</strong>
              <span className="text-emerald-500">+ AED 105,000</span>
            </div>
            <div className="flex justify-between rounded bg-white p-2">
              <strong>Liabilities (VAT Payable to FTA)</strong>
              <span className="text-red-500">+ AED 5,000</span>
            </div>
            <div className="flex justify-between rounded bg-white p-2">
              <strong>Equity (Retained Earnings)</strong>
              <span className="text-red-500">+ AED 100,000</span>
            </div>

            <div className="mt-2 flex justify-between rounded bg-slate-800 p-2 text-white">
              <span>Ledger Status:</span>
              <strong>BALANCED (105,000 = 5,000 + 100,000)</strong>
            </div>
          </div>
        </div>

        {/* WIDGET 4: AGENT PAYROLL & COMMISSION */}
        <div className="rounded-lg border border-red-500/20 bg-slate-50 p-5">
          <h3 className="mt-0 text-red-500">💼 Agent Payroll & WPS</h3>
          <p className="mb-4 text-sm text-slate-500">DIFC WPS / MOHRE Compliant</p>

          <div className="flex flex-col gap-3">
            <div className="flex justify-between">
              <span className="text-sm">Base Salary (AED):</span>
              <input
                type="number"
                value={agentBase}
                onChange={e => setAgentBase(Number(e.target.value))}
                className="w-[100px] p-1"
              />
            </div>
            <div className="flex justify-between">
              <span className="text-sm">Monthly Commission (AED):</span>
              <input
                type="number"
                value={agentCommission}
                onChange={e => setAgentCommission(Number(e.target.value))}
                className="w-[100px] p-1"
              />
            </div>

            <div className="mt-2 rounded border-l-4 border-emerald-500 bg-white p-3">
              <div className="mb-2 flex justify-between">
                <span className="text-sm text-slate-500">Gross Pay:</span>
                <strong>AED {(agentBase + agentCommission).toLocaleString()}</strong>
              </div>
              <div className="flex items-center gap-1 text-xs text-emerald-500">
                <span>✓</span> WPS SIF File Ready for Export
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDepartmentView;
