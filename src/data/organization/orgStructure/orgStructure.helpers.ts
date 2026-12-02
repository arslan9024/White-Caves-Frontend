import { EXECUTIVES, DIRECTORS } from './leadership.data';
import { DEPARTMENTS_CONFIG } from './departments.data';

const deptConfigs = DEPARTMENTS_CONFIG as unknown as Record<
  string,
  { director?: string; [key: string]: unknown }
>;

export const getExecutiveById = (id: string) => EXECUTIVES.find(e => e.id === id);
export const getDirectorById = (id: string) => DIRECTORS.find(d => d.id === id);
export const getDepartmentConfig = (deptId: string) => deptConfigs[deptId];
export const getDirectorByDepartment = (deptId: string) => {
  const config = deptConfigs[deptId];
  return config?.director ? getDirectorById(config.director) : null;
};

export default {
  EXECUTIVES,
  DIRECTORS,
  DEPARTMENTS_CONFIG,
  getExecutiveById,
  getDirectorById,
  getDepartmentConfig,
  getDirectorByDepartment,
};
