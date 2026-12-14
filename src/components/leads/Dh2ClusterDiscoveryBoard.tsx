// src/components/leads/Dh2ClusterDiscoveryBoard.tsx (< 220 lines | AEG-042 & AEG-056)
import React from 'react';
import { Building2, CheckCircle2, Send, UploadCloud } from 'lucide-react';

export interface Dh2ClusterMatrixRow {
  readonly cluster: string;
  readonly totalUnits: number;
  readonly ownersSynced: number;
  readonly whatsappActive: number;
  readonly iceColdQueue: number;
  readonly warmHotOnMaster: number;
}

export interface Dh2ClusterDiscoveryBoardProps {
  readonly rows: readonly Dh2ClusterMatrixRow[];
  readonly onSyncSheetAndContacts: () => void;
  readonly onVerifyWhatsAppBatch: () => void;
  readonly onLaunchClusterOutreach: (cluster: string) => void;
}

export const Dh2ClusterDiscoveryBoard: React.FC<Dh2ClusterDiscoveryBoardProps> = ({
  rows,
  onSyncSheetAndContacts,
  onVerifyWhatsAppBatch,
  onLaunchClusterOutreach,
}) => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <Building2 className="h-4 w-4 text-red-500" />
          <span>DAMAC Hills 2 Cluster Discovery Matrix</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSyncSheetAndContacts}
            className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1.5 font-medium text-white hover:bg-slate-800 dark:bg-slate-700"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Sync DH2 Sheet + Google Contacts
          </button>
          <button
            type="button"
            onClick={onVerifyWhatsAppBatch}
            className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Verify WhatsApp Numbers
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-slate-500 dark:text-slate-400">
          Upload your DAMAC Hills 2 Sheet and Google Contacts export to populate the cluster matrix.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3">Cluster</th>
                <th className="py-2 pr-3">Units</th>
                <th className="py-2 pr-3">Owners</th>
                <th className="py-2 pr-3">WA Active</th>
                <th className="py-2 pr-3">ICE_COLD</th>
                <th className="py-2 pr-3">WARM/HOT</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr
                  key={row.cluster}
                  className="border-b border-slate-100 dark:border-slate-800/60"
                >
                  <td className="py-2 pr-3 font-medium capitalize text-slate-900 dark:text-white">
                    {row.cluster}
                  </td>
                  <td className="py-2 pr-3">{row.totalUnits}</td>
                  <td className="py-2 pr-3">{row.ownersSynced}</td>
                  <td className="py-2 pr-3 text-emerald-600 dark:text-emerald-400">
                    {row.whatsappActive}
                  </td>
                  <td className="py-2 pr-3">{row.iceColdQueue}</td>
                  <td className="py-2 pr-3 font-semibold text-red-500">{row.warmHotOnMaster}</td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      disabled={row.iceColdQueue === 0}
                      onClick={() => onLaunchClusterOutreach(row.cluster)}
                      className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700 disabled:opacity-40"
                    >
                      <Send className="h-3 w-3" />
                      Launch Cluster Outreach
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
