/**
 * EmployeeLeaderboardPanel.logic.ts — Hook & Logic Layer
 */

import { useState, useMemo, useEffect } from 'react';
import companyLedger from '../../../../mocks/companyMasterLedger';
import { authFetch } from '../../../../utils/authFetch';

import { CORPORATE_DEPARTMENTS_12 } from '../../../../data/assistants35Registry.data';

export type LedgerPersonnel = {
  id: string;
  name: string;
  email?: string;
  roleTitle?: string;
  assignedDepartment?: string;
  accessLevel: number;
  commissionRule?: { agentSplit: number; companySplit: number };
};

export type LedgerDepartment = {
  id: string;
  num?: string;
  name: string;
  icon?: string;
  monthlyRevenueAED?: number;
  activeLeads?: number;
};

export function useEmployeeLeaderboardPanelLogic() {
  const departments: LedgerDepartment[] = useMemo(() => {
    return CORPORATE_DEPARTMENTS_12.map(d => ({
      id: d.id,
      num: d.code,
      name: d.name,
      icon: d.icon,
    }));
  }, []);

  const fallbackPersonnel: LedgerPersonnel[] = useMemo(() => {
    const raw = Array.isArray(companyLedger)
      ? companyLedger
      : (companyLedger as unknown as { personnel?: LedgerPersonnel[] }).personnel || [];
    return (raw as Array<Record<string, unknown>>).map(p => ({
      id: String(p.id || 'EMP-UNKNOWN'),
      name: String(p.name || 'Staff Member'),
      email: typeof p.email === 'string' ? p.email : undefined,
      roleTitle:
        typeof p.role === 'string'
          ? p.role
          : typeof p.roleTitle === 'string'
            ? p.roleTitle
            : undefined,
      assignedDepartment:
        typeof p.assignedDepartment === 'string' ? p.assignedDepartment : 'dept-06',
      accessLevel:
        typeof p.level === 'number'
          ? p.level
          : typeof p.accessLevel === 'number'
            ? p.accessLevel
            : 1,
    }));
  }, []);

  const [livePersonnel, setLivePersonnel] = useState<LedgerPersonnel[] | null>(null);

  useEffect(() => {
    let active = true;
    authFetch('/api/users?pageSize=100')
      .then(res => (res.ok ? res.json() : null))
      .then(payload => {
        if (!active || !payload) return;
        const rows = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload?.users)
              ? payload.users
              : [];
        if (rows.length > 0) {
          setLivePersonnel(
            rows.map((p: Record<string, unknown>) => ({
              id: String(p.id || 'EMP-UNKNOWN'),
              name: String(p.name || p.fullName || 'Staff Member'),
              email: typeof p.email === 'string' ? p.email : undefined,
              roleTitle:
                typeof p.roleTitle === 'string'
                  ? p.roleTitle
                  : typeof p.role === 'string'
                    ? p.role
                    : undefined,
              assignedDepartment:
                typeof p.assignedDepartment === 'string' ? p.assignedDepartment : 'dept-06',
              accessLevel: typeof p.accessLevel === 'number' ? p.accessLevel : 1,
            }))
          );
        }
      })
      .catch(() => {
        // Keep fallback ledger if server is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const personnel: LedgerPersonnel[] = livePersonnel ?? fallbackPersonnel;

  const [activeDeptId, setActiveDeptId] = useState<string>(departments[0]?.id || 'dept-06');
  const [viewMode, setViewMode] = useState<'department' | 'global'>('department');

  const activeDept = useMemo(
    () => departments.find(d => d.id === activeDeptId),
    [departments, activeDeptId]
  );

  const deptStaff = useMemo(
    () =>
      personnel
        .filter(p => p.assignedDepartment === activeDeptId)
        .sort((a, b) => b.accessLevel - a.accessLevel),
    [personnel, activeDeptId]
  );

  const manager = useMemo(() => deptStaff.find(p => p.accessLevel === 4), [deptStaff]);
  const supervisors = useMemo(() => deptStaff.filter(p => p.accessLevel === 3), [deptStaff]);
  const juniors = useMemo(() => deptStaff.filter(p => p.accessLevel === 2), [deptStaff]);
  const interns = useMemo(() => deptStaff.filter(p => p.accessLevel === 1), [deptStaff]);

  const globalTopManagers = useMemo(
    () => personnel.filter(p => p.accessLevel === 4).slice(0, 12),
    [personnel]
  );

  return {
    departments,
    personnel,
    activeDeptId,
    setActiveDeptId,
    viewMode,
    setViewMode,
    activeDept,
    deptStaff,
    manager,
    supervisors,
    juniors,
    interns,
    globalTopManagers,
  };
}
