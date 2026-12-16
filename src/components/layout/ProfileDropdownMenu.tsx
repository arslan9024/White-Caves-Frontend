import React, { FC } from 'react';
import {
  UserPreferencesDropdown,
  UserPreferencesDropdownProps,
} from './PublicNavbar/UserPreferencesDropdown';
import { useTheme, ThemeMode } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useGlobalCurrency } from '../../context/CurrencyContext';
import { Sun, Moon, Monitor, Globe, Coins, LucideIcon } from 'lucide-react';

export interface ProfileDropdownMenuProps extends UserPreferencesDropdownProps {}

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: LucideIcon }[] = [
  { mode: 'light', label: 'Light', icon: Sun },
  { mode: 'dark', label: 'Dark', icon: Moon },
  { mode: 'system', label: 'System', icon: Monitor },
];

export const ProfileDropdownMenu: FC<ProfileDropdownMenuProps> = ({ user, onClose }) => {
  const { themeMode, setThemeMode } = useTheme();
  const { language, setLanguage } = useLanguage();
  const { currency, setCurrency } = useGlobalCurrency();

  return (
    <div data-testid="profile-dropdown-menu" className="relative z-[1100]">
      <UserPreferencesDropdown user={user} onClose={onClose} />

      {/* Mobile-only compact Currency & Language + System Theme quick bar */}
      <div
        data-testid="profile-dropdown-mobile-controls"
        className="md:hidden mt-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 shadow-lg space-y-2"
      >
        <div className="flex items-center justify-between gap-1.5">
          {THEME_OPTIONS.map(({ mode, label, icon: Icon }) => (
            <button
              key={mode}
              type="button"
              data-testid={`mobile-pref-theme-${mode}`}
              onClick={() => setThemeMode(mode)}
              className={`flex-1 min-h-[36px] inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                themeMode === mode
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            data-testid="mobile-pref-currency"
            onClick={() => setCurrency(currency === 'AED' ? 'USD' : 'AED')}
            className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            <Coins size={13} />
            <span>{currency}</span>
          </button>
          <button
            type="button"
            data-testid="mobile-pref-language"
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            <Globe size={13} />
            <span>{language.toUpperCase()}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileDropdownMenu;
