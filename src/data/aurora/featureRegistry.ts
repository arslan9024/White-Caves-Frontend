import { FEATURE_REGISTRY_PART1 } from './featureRegistryPart1';
import { FEATURE_REGISTRY_PART2 } from './featureRegistryPart2';

export const FEATURE_REGISTRY = [...FEATURE_REGISTRY_PART1, ...FEATURE_REGISTRY_PART2];

export const getFeaturesByCategory = (category: string) =>
  FEATURE_REGISTRY.filter(f => f.category === category);
export const getFeaturesByStatus = (status: string) =>
  FEATURE_REGISTRY.filter(f => f.status === status);
export const getFeatureStats = () => ({
  total: FEATURE_REGISTRY.length,
  live: FEATURE_REGISTRY.filter(f => f.status === 'live').length,
  inProgress: FEATURE_REGISTRY.filter(f => f.status === 'in_progress').length,
  planned: FEATURE_REGISTRY.filter(f => f.status === 'planned').length,
  categories: [...new Set(FEATURE_REGISTRY.map(f => f.category))],
});

export default { FEATURE_REGISTRY, getFeaturesByCategory, getFeaturesByStatus, getFeatureStats };
