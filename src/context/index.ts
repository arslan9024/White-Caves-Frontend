/**
 * Global Context Quartet & Hooks - Central Export Point
 * ====================================================
 * 1. ThemeContext — Light / Dark / System luxury styling
 * 2. LanguageContext — English / Arabic / Spanish / Russian (LTR/RTL)
 * 3. CurrencyContext — AED / USD / EUR / GBP real-time FX
 * 4. UserRoleContext — 14-Role Sovereign Registry & Global RBAC Authority
 */

// 1. Theme Context
export { ThemeContext, ThemeProvider, useTheme } from './ThemeContext';
export type { ThemeMode, ThemeContextType } from './ThemeContext';

// 2. Language Context
export { LanguageContext, LanguageProvider, useLanguage, LANGUAGES } from './LanguageContext';
export type { LanguageType, LanguageContextType } from './LanguageContext';

// 3. Currency Context
export {
  CurrencyContext,
  CurrencyProvider,
  useGlobalCurrency,
  SUPPORTED_CURRENCIES,
} from './CurrencyContext';
export type { CurrencyCode, CurrencyItem, CurrencyContextType } from './CurrencyContext';

export {
  AuthSessionContext,
  AuthSessionProvider,
  useAuthState,
  useAuthActions,
  useAuthSession,
} from './AuthSessionContext';
export type { AuthState, AuthActions } from './AuthSessionContext';

export { AppProviders } from './AppProviders';

// 4. User Role & Auth Context
export {
  UserRoleContext,
  UserRoleProvider,
  useUserRole,
  ALL_SOVEREIGN_ROLES,
  ROLE_DEFAULT_LEVELS,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  ROLE_TIERS,
  ROLE_DEFAULT_PERMISSIONS,
  DEMO_ROLE_PROFILES,
} from './UserRoleContext';
export type {
  UserRole,
  AccessLevel,
  RoleTier,
  UserProfile,
  UserRoleContextType,
} from './UserRoleContext';

// Toast Context & Hooks
export { ToastContext, ToastProvider } from './ToastContext';
export type { Toast, ToastContextType, ToastType, ToastPosition } from './ToastContext';

// 5. Jack Sparrow Navigation Protocol (JSP-NAV-001 / TURING-NAV-TREE-009)
export {
  TreeNavigationContext,
  TreeNavigationProvider,
  useTreeNavigation,
} from './TreeNavigationContext';
export type {
  TreeNavigationContextType,
  TreeNavState,
  TreeBreadcrumb,
  NavLevel,
} from './TreeNavigationContext';

export {
  useToast,
  useSuccessToast,
  useErrorToast,
  useWarningToast,
  useInfoToast,
  useCustomToast,
} from './useToast';
