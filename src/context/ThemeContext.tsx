import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type ThemeId = 'orbit-light' | 'cosmic-dark' | 'nebula' | 'solar' | 'midnight';

interface ThemeConfig {
  id: ThemeId;
  label: string;
  accent: string;
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
  themes: ThemeConfig[];
}

const THEMES: ThemeConfig[] = [
  { id: 'orbit-light', label: 'Orbit', accent: '#C34A36' },
  { id: 'cosmic-dark', label: 'Cosmic', accent: '#FF8066' },
  { id: 'nebula', label: 'Nebula', accent: '#845EC2' },
  { id: 'solar', label: 'Solar', accent: '#FFD93D' },
  { id: 'midnight', label: 'Midnight', accent: '#5696C7' },
];

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Keep the server render and the first client render identical for hydration.
  const [theme, setThemeState] = useState<ThemeId>('orbit-light');

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem('pluto-theme');
      if (storedTheme && THEMES.some((item) => item.id === storedTheme)) {
        setThemeState(storedTheme as ThemeId);
      }
    } catch {
      // Storage can be unavailable in private or restricted browsing contexts.
    }
  }, []);

  const setTheme = useCallback((id: ThemeId) => {
    setThemeState(id);
    try {
      localStorage.setItem('pluto-theme', id);
    } catch {
      // The selected theme still applies for the current session.
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export type { ThemeId, ThemeConfig };
