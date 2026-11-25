'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ThemeName = 'claro' | 'escuro' | 'dracula' | 'gray' | 'crepusculo';

interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'claro',
  setTheme: () => undefined,
});

const themeLabels: Record<ThemeName, string> = {
  claro: 'Claro',
  escuro: 'Escuro',
  dracula: 'Dracula',
  gray: 'Gray',
  crepusculo: 'Crepúsculo',
};

function isThemeName(value: string | null): value is ThemeName {
  return value === 'claro' ||
    value === 'escuro' ||
    value === 'dracula' ||
    value === 'gray' ||
    value === 'crepusculo';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>(() => {
    if (typeof window === 'undefined') return 'claro';
    const stored = window.localStorage.getItem('tributolab-theme');
    return isThemeName(stored) ? stored : 'claro';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function setTheme(nextTheme: ThemeName) {
    setThemeState(nextTheme);
    window.localStorage.setItem('tributolab-theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-white p-5">
      <legend className="px-1 text-sm font-semibold text-slate-950">Tema visual</legend>
      <p className="mb-4 text-sm text-slate-500">
        Escolha a aparência da aplicação. A preferência é aplicada imediatamente e salva neste dispositivo.
      </p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {(Object.entries(themeLabels) as [ThemeName, string][]).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            className={[
              'h-11 rounded-xl border px-3 text-sm font-semibold transition-colors',
              theme === value
                ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text-primary)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]',
            ].join(' ')}
            aria-pressed={theme === value}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
