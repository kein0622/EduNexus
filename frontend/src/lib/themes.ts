// 강조색(accent) 테마 프리셋. 서버(무플래시 스크립트)와 클라이언트에서 공유.

export interface AccentTheme {
  id: string;
  name: string;
  primary: string;
  primaryForeground: string;
  accent: string;
}

export const THEME_STORAGE_KEY = "edunexus.theme";
export const MODE_STORAGE_KEY = "edunexus.mode";
export const DEFAULT_THEME_ID = "indigo";

export type ColorMode = "light" | "dark" | "system";
export const DEFAULT_MODE: ColorMode = "system";

export const accentThemes: AccentTheme[] = [
  { id: "indigo", name: "인디고", primary: "#4f46e5", primaryForeground: "#ffffff", accent: "#0ea5e9" },
  { id: "blue", name: "블루", primary: "#2563eb", primaryForeground: "#ffffff", accent: "#38bdf8" },
  { id: "violet", name: "바이올렛", primary: "#7c3aed", primaryForeground: "#ffffff", accent: "#c4b5fd" },
  { id: "emerald", name: "에메랄드", primary: "#059669", primaryForeground: "#ffffff", accent: "#34d399" },
  { id: "teal", name: "틸", primary: "#0d9488", primaryForeground: "#ffffff", accent: "#2dd4bf" },
  { id: "rose", name: "로즈", primary: "#e11d48", primaryForeground: "#ffffff", accent: "#fb7185" },
  { id: "amber", name: "앰버", primary: "#d97706", primaryForeground: "#ffffff", accent: "#fbbf24" },
];

export function getTheme(id: string): AccentTheme | undefined {
  return accentThemes.find((t) => t.id === id);
}

/** Inline script (runs before paint) that applies saved theme + mode to avoid FOUC. */
export function themeInitScript(): string {
  const map: Record<string, [string, string, string]> = {};
  for (const t of accentThemes) {
    map[t.id] = [t.primary, t.primaryForeground, t.accent];
  }
  return `(function(){try{var d=document.documentElement;var m=${JSON.stringify(
    map,
  )};var t=localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY,
  )});if(t&&m[t]){var s=d.style;s.setProperty('--primary',m[t][0]);s.setProperty('--primary-foreground',m[t][1]);s.setProperty('--accent',m[t][2]);}var mode=localStorage.getItem(${JSON.stringify(
    MODE_STORAGE_KEY,
  )})||'system';var dark=mode==='dark'||(mode==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',dark);}catch(e){}})();`;
}
