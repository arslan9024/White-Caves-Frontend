import React from 'react';
import { ThemeProvider } from './ThemeContext';
import { LanguageProvider } from './LanguageContext';
import { CurrencyProvider } from './CurrencyContext';
import { AuthSessionProvider } from './AuthSessionContext';

/**
 * Composes the 4 active Sovereign Contexts (AEG-003 / AEG-041):
 * 1. ThemeContext
 * 2. LanguageContext
 * 3. CurrencyContext
 * 4. AuthSessionContext
 */
export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>
    <LanguageProvider>
      <CurrencyProvider>
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </CurrencyProvider>
    </LanguageProvider>
  </ThemeProvider>
);
