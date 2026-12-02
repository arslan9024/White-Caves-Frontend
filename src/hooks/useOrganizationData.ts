import { useState, useEffect, useCallback } from 'react';
import organizationApi from '../services/organizationApi';

export function useOrganizationData() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [assistants, setAssistants] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasData, setHasData] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [deptRes, asstRes, teamRes, svcRes, empRes, statsRes] = await Promise.all([
        organizationApi.getDepartments({ populate: true }),
        organizationApi.getAssistants(),
        organizationApi.getTeams(),
        organizationApi.getServices(),
        organizationApi.getEmployees({ limit: 200 }),
        organizationApi.getStats(),
      ]);

      setDepartments(deptRes.data || []);
      setAssistants(asstRes.data || []);
      setTeams(teamRes.data || []);
      setServices(svcRes.data || []);
      setEmployees(empRes.data || []);
      setStats(statsRes.data || null);
      setHasData((deptRes.data?.length || 0) > 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setHasData(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const seedDatabase = useCallback(async () => {
    setSeeding(true);
    setError(null);
    try {
      await organizationApi.seedFullDatabase();
      await fetchAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSeeding(false);
    }
  }, [fetchAll]);

  const checkAndSeed = useCallback(async () => {
    try {
      const statusRes = await organizationApi.getSeedStatus();
      if (!statusRes.data?.hasData) {
        await seedDatabase();
      } else {
        await fetchAll();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setLoading(false);
    }
  }, [fetchAll, seedDatabase]);

  useEffect(() => {
    checkAndSeed();
  }, []);

  const getAssistantsByDepartment = useCallback(
    (deptId: string) => {
      return assistants.filter(a => a.department?._id === deptId || a.department === deptId);
    },
    [assistants]
  );

  const getServicesByCategory = useCallback(
    (category: string) => {
      return services.filter(s => s.category === category);
    },
    [services]
  );

  const getTeamsByDepartment = useCallback(
    (deptId: string) => {
      return teams.filter(t => t.department?._id === deptId || t.department === deptId);
    },
    [teams]
  );

  const getEmployeesByDepartment = useCallback(
    (deptId: string) => {
      return employees.filter(e => e.department?._id === deptId || e.department === deptId);
    },
    [employees]
  );

  const getEmployeesByLevel = useCallback(
    (level: string) => {
      return employees.filter(e => e.level === level);
    },
    [employees]
  );

  return {
    departments,
    assistants,
    teams,
    services,
    employees,
    stats,
    loading,
    error,
    hasData,
    seeding,
    refetch: fetchAll,
    seedDatabase,
    getAssistantsByDepartment,
    getServicesByCategory,
    getTeamsByDepartment,
    getEmployeesByDepartment,
    getEmployeesByLevel,
  };
}

export function useDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    organizationApi
      .getDepartments({ populate: true })
      .then(res => setDepartments(res.data || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { departments, loading, error };
}

export function useAssistants(departmentId = null) {
  const [assistants, setAssistants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const options = departmentId ? { department: departmentId } : {};
    organizationApi
      .getAssistants(options)
      .then(res => setAssistants(res.data || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [departmentId]);

  return { assistants, loading, error };
}

export function useServices(category = null) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const options = category ? { category } : {};
    organizationApi
      .getServices(options)
      .then(res => setServices(res.data || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [category]);

  return { services, loading, error };
}

export function useOrganizationStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    organizationApi
      .getStats()
      .then(res => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading };
}

export default useOrganizationData;
