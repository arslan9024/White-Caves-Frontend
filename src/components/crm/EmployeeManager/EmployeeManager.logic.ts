// FILE: src/components/crm/EmployeeManager/EmployeeManager.logic.ts
/**
 * White Caves Real Estate LLC - Employee Management Logic
 * Standard: AEGIS Canonical 12-Way Architecture Standard (Logic - Tier 2)
 * Single Purpose File Law: < 350 lines
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { EmployeeNode } from './EmployeeManager.types';
import { INITIAL_EMPLOYEES_SEED, PILLARS_7 } from './EmployeeManager.data';
import { EmployeeTelemetry } from './EmployeeManager.telemetry';
import { loadEmployeesCache, saveEmployeesCache } from './EmployeeManager.cache';
import { useRecordHighlight } from '../../../hooks/useRecordHighlight';
import {
  calculateFlatSlabPayout,
  DEFAULT_COMMISSION_SLABS,
} from '../../../../shared/contracts/commissionSlab.fp';
import {
  executeHireEmployeeWorkflow,
  executeUpdateEmployeeWorkflow,
  executeDemoteEmployeeWorkflow,
  executeReassignEmployeeWorkflow,
} from './EmployeeManager.workflow';

export function useEmployeeManager() {
  const [employees, setEmployees] = useState<EmployeeNode[]>(() => {
    const cached = loadEmployeesCache();
    return cached && cached.length > 0 ? cached : INITIAL_EMPLOYEES_SEED;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPillar, setSelectedPillar] = useState('all');
  const [selectedRoleTier, setSelectedRoleTier] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    EmployeeTelemetry.track('MOUNT', { initialCount: employees.length });
  }, []);

  // Drawer / modal states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeNode | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { highlightedId, triggerHighlight } = useRecordHighlight(4000);

  // Synchronize drawer state bidirectionally with URL search parameters
  useEffect(() => {
    const drawerParam = searchParams.get('drawer');
    const idParam = searchParams.get('id');

    if (drawerParam === 'create') {
      setEditingEmployee(null);
      setIsDrawerOpen(true);
    } else if (drawerParam === 'edit' && idParam) {
      const match = employees.find(
        e =>
          e._id.toLowerCase() === idParam.toLowerCase() ||
          e.employeeCode.toLowerCase() === idParam.toLowerCase()
      );
      if (match) {
        setEditingEmployee(match);
        setIsDrawerOpen(true);
      }
    } else if (!drawerParam && isDrawerOpen) {
      setIsDrawerOpen(false);
      setEditingEmployee(null);
    }
  }, [searchParams, employees]);

  const showStatus = useCallback((msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 4000);
  }, []);

  // CRUD Workflows dispatch
  const handleHireEmployee = useCallback(
    (payload: Omit<EmployeeNode, '_id' | 'employeeCode'>) => {
      let createdId: string | null = null;
      setEmployees(prev => {
        const res = executeHireEmployeeWorkflow(prev, payload);
        showStatus(res.message);
        if (res.success) {
          saveEmployeesCache(res.employees);
          EmployeeTelemetry.track('HIRE', { meta: { fullName: payload.fullName } });
          const newlyCreated = res.employees.find(e => e.fullName === payload.fullName);
          if (newlyCreated) createdId = newlyCreated._id;
          return res.employees;
        }
        return prev;
      });
      setIsDrawerOpen(false);
      if (createdId) triggerHighlight(createdId);
    },
    [showStatus, triggerHighlight]
  );

  const handleUpdateEmployee = useCallback(
    (id: string, patch: Partial<EmployeeNode>) => {
      setEmployees(prev => {
        const res = executeUpdateEmployeeWorkflow(prev, id, patch);
        showStatus(res.message);
        if (res.success) {
          saveEmployeesCache(res.employees);
          EmployeeTelemetry.track('UPDATE', { meta: { id } });
          return res.employees;
        }
        return prev;
      });
      setIsDrawerOpen(false);
      triggerHighlight(id);
    },
    [showStatus, triggerHighlight]
  );

  const handleDemoteEmployee = useCallback(
    (id: string, reason?: string) => {
      setEmployees(prev => {
        const res = executeDemoteEmployeeWorkflow(prev, id, reason);
        showStatus(res.message);
        if (res.success) {
          saveEmployeesCache(res.employees);
          EmployeeTelemetry.track('ROLE_ROTATION', { meta: { id, reason } });
          return res.employees;
        }
        return prev;
      });
    },
    [showStatus]
  );

  const handleReassignEmployee = useCallback(
    (id: string, targetPillarId: string, targetPillarName: string, targetSupervisor: string) => {
      setEmployees(prev => {
        const res = executeReassignEmployeeWorkflow(
          prev,
          id,
          targetPillarId,
          targetPillarName,
          targetSupervisor
        );
        showStatus(res.message);
        if (res.success) {
          saveEmployeesCache(res.employees);
          EmployeeTelemetry.track('ROLE_ROTATION', { meta: { id, targetPillarId } });
          return res.employees;
        }
        return prev;
      });
    },
    [showStatus]
  );

  const handleOpenCreate = useCallback(() => {
    setEditingEmployee(null);
    setIsDrawerOpen(true);
  }, []);

  const handleOpenEdit = useCallback((employee: EmployeeNode) => {
    setEditingEmployee(employee);
    setIsDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    setEditingEmployee(null);
  }, []);

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      if (selectedPillar !== 'all' && emp.pillarId !== selectedPillar) return false;
      if (selectedRoleTier !== 'all' && emp.roleTier !== selectedRoleTier) return false;
      if (selectedStatus !== 'all' && emp.status !== selectedStatus) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeCode.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        (emp.reraCardNumber && emp.reraCardNumber.toLowerCase().includes(q))
      );
    });
  }, [employees, searchQuery, selectedPillar, selectedRoleTier, selectedStatus]);

  // Key metrics
  const metrics = useMemo(() => {
    const total = employees.length;
    const active = employees.filter(e => e.status === 'active').length;
    const directors = employees.filter(
      e => e.roleTier === 'DIRECTOR' || e.roleTier === 'EXECUTIVE'
    ).length;
    const brokers = employees.filter(e => e.roleTier === 'BROKER').length;
    return { total, active, directors, brokers };
  }, [employees]);

  return {
    employees,
    filteredEmployees,
    searchQuery,
    setSearchQuery,
    selectedPillar,
    setSelectedPillar,
    selectedRoleTier,
    setSelectedRoleTier,
    selectedStatus,
    setSelectedStatus,
    statusToast,
    error,
    setError,
    isDrawerOpen,
    editingEmployee,
    highlightedEmpId: highlightedId,
    triggerHighlight,
    metrics,
    pillars: PILLARS_7,
    handleHireEmployee,
    handleUpdateEmployee,
    handleDemoteEmployee,
    handleReassignEmployee,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseDrawer,
  };
}

/**
 * Progressive Employee Commission Slab Formula (MESH_TOPOLOGY Protocol)
 * Delegates to shared/contracts/commissionSlab.fp.ts (FLAT mode) so there is one source of truth.
 */
export function calculateEmployeeCommissionSplit(grossCommissionAED: number): number {
  if (grossCommissionAED <= 0) return 0.5;
  return calculateFlatSlabPayout(grossCommissionAED, DEFAULT_COMMISSION_SLABS).effectiveAgentRatio;
}

/**
 * Client Performance Loyalty Milestone
 * Repeat clients (e.g. 3rd lease renewal or 2nd purchase) unlock 10% cashback voucher
 */
export function calculateClientLoyaltyVoucher(
  completedTransactions: number,
  serviceChargeOrCommissionAED: number
): { eligible: boolean; cashbackAED: number; voucherCode?: string } {
  if (completedTransactions >= 2) {
    return {
      eligible: true,
      cashbackAED: Math.round(serviceChargeOrCommissionAED * 0.1),
      voucherCode: `LOYALTY-10-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
    };
  }
  return { eligible: false, cashbackAED: 0 };
}
