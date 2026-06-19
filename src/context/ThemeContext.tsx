import React, { createContext, useContext, useMemo } from 'react';
import type { ThemePalette } from '../types/schema';

const DEFAULT_THEME: ThemePalette = {
  primary: '#FF6B8A',
  secondary: '#4ECDC4',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  accent: '#FFD93D',
  border: '#E5E7EB',
};

const ThemeContext = createContext<ThemePalette>(DEFAULT_THEME);

interface ThemeProviderProps {
  theme: ThemePalette | undefined;
  children: React.ReactNode;
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const value = useMemo(() => theme ?? DEFAULT_THEME, [theme]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemePalette {
  return useContext(ThemeContext);
}
