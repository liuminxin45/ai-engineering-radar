"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemePreference = "system" | "light" | "dark";

type ThemeContextValue = {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useRadarTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useRadarTheme must be used within SiteUiProvider");
  }
  return ctx;
}

export function SiteUiProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("radar-theme");
      if (saved === "system" || saved === "light" || saved === "dark") {
        setTheme(saved);
      }
    } catch {
      /* Storage is optional. */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("radar-theme", theme);
    } catch {
      /* Storage is optional. */
    }
  }, [theme, ready]);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return (
    <ThemeContext.Provider value={value}>
      <div className="radar-ui" data-preference={theme}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
