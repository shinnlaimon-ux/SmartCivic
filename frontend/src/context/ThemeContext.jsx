import { useEffect, useState } from 'react';
import { ThemeContext } from './useAppContexts';

const STORAGE_KEY = 'sc-theme';
const THEME_OPTIONS = ['dark', 'light', 'matcha', 'lavendar', 'summar'];

function readStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (THEME_OPTIONS.includes(saved)) {
      return saved;
    }
    if (saved === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);

  const isDark = theme === 'dark';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.remove(...THEME_OPTIONS);
    if (theme !== 'light') {
      root.classList.add(theme);
    }
  }, [theme]);

  const setTheme = (next) => {
    const valid = THEME_OPTIONS.includes(next) ? next : 'light';
    setThemeState(valid);
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
