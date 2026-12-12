/**
 * SanctumDepartmentSidebar.tsx — 12 Locked Departments navigation & drag-drop target
 * @compliance AEG-042 (<350 lines), AEG-056 (Zero inline styles)
 */
import React from 'react';
import { styles } from './Style.style';

interface DepartmentSummary {
  deptCode: string;
  name: string;
  director: { name: string };
  managers: unknown[];
}

interface SanctumDepartmentSidebarProps {
  departments: DepartmentSummary[];
  selectedDeptCode: string;
  draggedAgentId: string | null;
  onSelectDept: (deptCode: string) => void;
  onTransferManager: (agentId: string, targetDeptCode: string) => void;
  onClearDraggedAgent: () => void;
}

export const SanctumDepartmentSidebar: React.FC<SanctumDepartmentSidebarProps> = ({
  departments,
  selectedDeptCode,
  draggedAgentId,
  onSelectDept,
  onTransferManager,
  onClearDraggedAgent,
}) => {
  return (
    <aside className={styles.deptList} aria-label="12 Locked Departments">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          12 Locked Departments (Drop Target)
        </span>
        <span className="text-xs text-[#EF4444] font-mono font-semibold">12/12</span>
      </div>
      <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[calc(100vh-280px)] pr-1">
        {departments.map(dept => {
          const isActive = dept.deptCode === selectedDeptCode;
          return (
            <button
              key={dept.deptCode}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectDept(dept.deptCode)}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                const srcId = e.dataTransfer.getData('text/plain') || draggedAgentId;
                if (srcId) onTransferManager(srcId, dept.deptCode);
                onClearDraggedAgent();
              }}
              className={`${styles.deptItem} ${isActive ? styles.deptItemActive : styles.deptItemInactive}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    isActive ? 'bg-[#EF4444] shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-slate-600'
                  }`}
                />
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-xs font-bold leading-tight truncate">{dept.name}</span>
                  <span className="text-[10px] text-slate-400 truncate">
                    Dir: {dept.director.name} • {dept.managers.length} Mgrs
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                {dept.deptCode}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
