"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  accentThemes,
  getTheme,
  DEFAULT_THEME_ID,
  DEFAULT_MODE,
  THEME_STORAGE_KEY,
  MODE_STORAGE_KEY,
  type ColorMode,
} from "./themes";

interface ThemeContextValue {
  themeId: string;
  setTheme: (id: string) => void;
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
  /** effective dark state after resolving "system" */
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(id: string) {
  const t = getTheme(id);
  if (!t) return;
  const s = document.documentElement.style;
  s.setProperty("--primary", t.primary);
  s.setProperty("--primary-foreground", t.primaryForeground);
  s.setProperty("--accent", t.accent);
}

function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolveDark(mode: ColorMode) {
  return mode === "dark" || (mode === "system" && systemPrefersDark());
}

function applyMode(mode: ColorMode) {
  document.documentElement.classList.toggle("dark", resolveDark(mode));
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [mode, setModeState] = useState<ColorMode>(DEFAULT_MODE);
  const [isDark, setIsDark] = useState(false);

  // sync context state with what the inline no-flash script already applied
  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    const savedMode =
      (window.localStorage.getItem(MODE_STORAGE_KEY) as ColorMode | null) ??
      DEFAULT_MODE;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of saved theme/mode
    if (savedTheme && getTheme(savedTheme)) setThemeId(savedTheme);
    setModeState(savedMode);
    setIsDark(resolveDark(savedMode));
  }, []);

  // when in "system" mode, follow OS changes live
  useEffect(() => {
    if (mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      applyMode("system");
      setIsDark(mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  const setTheme = useCallback((id: string) => {
    if (!getTheme(id)) return;
    applyTheme(id);
    window.localStorage.setItem(THEME_STORAGE_KEY, id);
    setThemeId(id);
  }, []);

  const setMode = useCallback((next: ColorMode) => {
    applyMode(next);
    window.localStorage.setItem(MODE_STORAGE_KEY, next);
    setModeState(next);
    setIsDark(resolveDark(next));
  }, []);

  return (
    <ThemeContext.Provider
      value={{ themeId, setTheme, mode, setMode, isDark }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}

export { accentThemes };
