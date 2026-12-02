import { EMPLOYEES } from './employeesData';
import { WHATSAPP_AGENTS } from './whatsappAgentsData';

export { EMPLOYEES, WHATSAPP_AGENTS };

export const getEmployeeById = (id: string) => EMPLOYEES.find(e => e.id === id);
export const getEmployeesByDepartment = (dept: string) =>
  EMPLOYEES.filter(e => e.department === dept);
export const getEmployeesByReportsTo = (managerId: string) =>
  EMPLOYEES.filter(e => e.reportsTo === managerId);

export default {
  EMPLOYEES,
  WHATSAPP_AGENTS,
  getEmployeeById,
  getEmployeesByDepartment,
  getEmployeesByReportsTo,
};
