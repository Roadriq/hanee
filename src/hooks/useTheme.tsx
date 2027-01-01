import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const STORAGE_KEY = 'hanin-christmas-mode';
export type Theme = 'original' | 'christmas';

interface ThemeContextValue {
  theme: Theme;
  isChristmas: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'original',
  isChristmas: false,
  toggle: () => {},
});

function readInitial(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'christmas'
      ? 'christmas'
      : 'original';
  } catch {
    return 'original';
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitial);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'christmas') root.setAttribute('data-theme', 'christmas');
    else root.removeAttribute('data-theme');
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage unavailable — theme still works for this session */
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'christmas' ? 'original' : 'christmas'));
  }, []);

  const value = useMemo(
    () => ({ theme, isChristmas: theme === 'christmas', toggle }),
    [theme, toggle]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
