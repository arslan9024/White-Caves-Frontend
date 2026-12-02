import { departmentContentMap } from './departmentContentMap.data';

/**
 * Helper function to get all departments
 */
export const getAllDepartments = () => {
  return Object.entries(departmentContentMap).map(([key, dept]) => ({
    id: key,
    ...dept,
  }));
};

const deptMap = departmentContentMap as Record<string, any>;

/**
 * Helper function to get department by ID
 */
export const getDepartmentById = (deptId: string) => {
  return deptMap[deptId] || null;
};

/**
 * Helper function to get all services for a department
 */
export const getServicesByDepartment = (deptId: string) => {
  const dept = deptMap[deptId];
  if (!dept) return [];
  return Object.entries(dept.services as Record<string, any>).map(([key, service]) => ({
    id: key,
    ...service,
  }));
};

/**
 * Helper function to get service by ID within department
 */
export const getServiceById = (deptId: string, serviceId: string) => {
  const dept = deptMap[deptId];
  if (!dept || !dept.services[serviceId]) return null;
  return {
    id: serviceId,
    ...dept.services[serviceId],
  };
};

/**
 * Helper function to get subitems for a service
 */
export const getSubitemsByService = (deptId: string, serviceId: string) => {
  const service = getServiceById(deptId, serviceId);
  return service?.subitems || [];
};

/**
 * Helper function to get default department for user role
 * Maps user role to default department
 */
export const getDefaultDepartmentForRole = (userRole: string) => {
  const roleToDefaultDept: Record<string, string> = {
    sales: 'SALES',
    agent: 'SALES',
    operations: 'OPERATIONS',
    'property-manager': 'PROPERTIES',
    finance: 'FINANCE',
    cfo: 'FINANCE',
    compliance: 'COMPLIANCE',
    legal: 'COMPLIANCE',
    analytics: 'ANALYTICS',
    bi: 'ANALYTICS',
    marketing: 'MARKETING',
    hr: 'HUMAN_RESOURCES',
    tech: 'TECHNOLOGY',
    cto: 'TECHNOLOGY',
    md: 'EXECUTIVE',
    executive: 'EXECUTIVE',
  };

  return roleToDefaultDept[userRole] || 'OPERATIONS';
};

/**
 * Helper function to filter departments by user permissions
 */
export const filterDepartmentsByPermissions = (permissions: string[]) => {
  return getAllDepartments().filter(dept => {
    return dept.permissions.some((perm: string) => permissions.includes(perm));
  });
};

/**
 * Helper function to filter services by user permissions
 */
export const filterServicesByPermissions = (deptId: string, permissions: string[]) => {
  return getServicesByDepartment(deptId).filter(service => {
    return service.permissions.some((perm: string) => permissions.includes(perm));
  });
};

/**
 * Helper function to filter subitems by user permissions
 */
export const filterSubitemsByPermissions = (
  deptId: string,
  serviceId: string,
  permissions: string[]
) => {
  return getSubitemsByService(deptId, serviceId).filter((subitem: { permissions: string[] }) => {
    return subitem.permissions.some((perm: string) => permissions.includes(perm));
  });
};
