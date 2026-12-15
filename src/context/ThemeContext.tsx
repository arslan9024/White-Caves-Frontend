import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
  ReactNode,
  Dispatch,
  SetStateAction,
  FC,
} from 'react';
import { safeStorage } from '../utils/safeStorage';

export type ThemeMode = 'light' | 'dark' | 'system';
export type DataClassification = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL';

export interface ThemeContextType {
  isDark: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  updateTheme: (mode: ThemeMode) => void;
  isLoading: boolean;
  /** @deprecated Use setThemeMode instead */
  setIsDark: Dispatch<SetStateAction<boolean>>;
  dataClassification: DataClassification;
  setDataClassification: (tier: DataClassification) => void;
  resetDataClassification: (tier?: DataClassification) => void;
  privacyBlur: boolean;
  togglePrivacyBlur: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export const ThemeProvider: FC<ThemeProviderProps> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const saved = safeStorage.get('themeMode') as ThemeMode | null;
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    // Legacy support
    const legacy = safeStorage.get('theme');
    if (legacy === 'dark') return 'dark';
    if (legacy === 'light') return 'light';
    return 'system';
  });

  const [systemDark, setSystemDark] = useState<boolean>(getSystemDark);
  const [isLoading, setIsLoading] = useState(false);
  const [dataClassification, setDataClassificationState] = useState<DataClassification>('INTERNAL');
  const [privacyBlur, setPrivacyBlur] = useState<boolean>(
    () => safeStorage.get('privacyBlur') === 'true'
  );

  const setDataClassification = useCallback((tier: DataClassification) => {
    setDataClassificationState(prev => {
      const rank: Record<DataClassification, number> = { PUBLIC: 0, INTERNAL: 1, CONFIDENTIAL: 2 };
      return rank[tier] >= rank[prev] ? tier : prev;
    });
  }, []);

  const resetDataClassification = useCallback((tier: DataClassification = 'INTERNAL') => {
    setDataClassificationState(tier);
  }, []);

  const togglePrivacyBlur = useCallback(() => {
    setPrivacyBlur(prev => {
      const next = !prev;
      safeStorage.set('privacyBlur', String(next));
      return next;
    });
  }, []);

  // Listen to OS preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemDark);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setIsLoading(true);
    setThemeModeState(mode);
    safeStorage.set('themeMode', mode);
    safeStorage.set('theme', mode === 'dark' ? 'dark' : mode === 'light' ? 'light' : 'system');
    setIsLoading(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState(prev => {
      let next: ThemeMode = 'dark';
      if (prev === 'dark') next = 'light';
      else if (prev === 'light') next = 'system';
      else next = 'dark';

      safeStorage.set('themeMode', next);
      safeStorage.set('theme', next === 'dark' ? 'dark' : next === 'light' ? 'light' : 'system');
      return next;
    });
  }, []);

  // Legacy compat: setIsDark toggles between light/dark
  const setIsDark: Dispatch<SetStateAction<boolean>> = useCallback(
    value => {
      const next = typeof value === 'function' ? value(isDark) : value;
      setThemeMode(next ? 'dark' : 'light');
    },
    [isDark, setThemeMode]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.add('theme-transition');
    if (isDark) {
      document.body.classList.add('dark-mode');
      document.documentElement.classList.add('dark');
    } else {
      document.body.classList.remove('dark-mode');
      document.documentElement.classList.remove('dark');
    }
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme-mode', themeMode);
    document.documentElement.setAttribute('data-classification', dataClassification);
    document.documentElement.setAttribute('data-privacy-blur', String(privacyBlur));

    const timer = setTimeout(() => {
      document.body.classList.remove('theme-transition');
    }, 400);

    return () => clearTimeout(timer);
  }, [isDark, themeMode, dataClassification, privacyBlur]);

  const value = useMemo(
    () => ({
      isDark,
      themeMode,
      setThemeMode,
      toggleTheme,
      updateTheme: setThemeMode,
      isLoading,
      setIsDark,
      dataClassification,
      setDataClassification,
      resetDataClassification,
      privacyBlur,
      togglePrivacyBlur,
    }),
    [
      isDark,
      themeMode,
      setThemeMode,
      toggleTheme,
      isLoading,
      setIsDark,
      dataClassification,
      setDataClassification,
      resetDataClassification,
      privacyBlur,
      togglePrivacyBlur,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Graceful fallback for isolated component testing or external renderers
    return {
      isDark: false,
      themeMode: 'light',
      setThemeMode: () => {},
      toggleTheme: () => {},
      updateTheme: () => {},
      isLoading: false,
      setIsDark: () => {},
      dataClassification: 'INTERNAL',
      setDataClassification: () => {},
      resetDataClassification: () => {},
      privacyBlur: false,
      togglePrivacyBlur: () => {},
    };
  }
  return context;
};

export default ThemeProvider;
