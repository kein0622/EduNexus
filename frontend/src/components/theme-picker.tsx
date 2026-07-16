"use client";

import { useState } from "react";
import { Palette, Check, Sun, Moon, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme, accentThemes } from "@/lib/theme";
import type { ColorMode } from "@/lib/themes";

const modeOptions: { id: ColorMode; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "라이트", icon: Sun },
  { id: "dark", label: "다크", icon: Moon },
  { id: "system", label: "자동", icon: Monitor },
];

export function ThemePicker() {
  const { themeId, setTheme, mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const active = accentThemes.find((t) => t.id === themeId) ?? accentThemes[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
      >
        <Palette className="h-4 w-4" />
        <span className="flex-1 text-left">테마 색상</span>
        <span
          className="h-4 w-4 rounded-full border border-border"
          style={{ background: active.primary }}
        />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-20 mb-2 w-full rounded-lg border border-border bg-surface p-3 shadow-lg">
          <p className="mb-2 px-1 text-xs font-semibold text-muted-foreground">
            화면 모드
          </p>
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
            {modeOptions.map((m) => {
              const Icon = m.icon;
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors",
                    selected
                      ? "bg-surface text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {m.label}
                </button>
              );
            })}
          </div>

          <p className="mb-2 px-1 text-xs font-semibold text-muted-foreground">
            강조 색상 선택
          </p>
          <div className="grid grid-cols-4 gap-2">
            {accentThemes.map((t) => {
              const selected = t.id === themeId;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    setOpen(false);
                  }}
                  title={t.name}
                  aria-label={t.name}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full transition-transform hover:scale-110",
                    selected && "ring-2 ring-offset-2 ring-offset-surface",
                  )}
                  style={{
                    background: t.primary,
                    // @ts-expect-error CSS custom prop for ring color
                    "--tw-ring-color": t.primary,
                  }}
                >
                  {selected && <Check className="h-4 w-4 text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
