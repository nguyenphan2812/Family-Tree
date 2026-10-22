"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme, type Theme } from "@/src/providers/ThemeProvider";
import { useTranslation } from "@/src/i18n";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options: Array<{ value: Theme; label: string; icon: string }> = [
    { value: "light", label: t("theme.light"), icon: "☀️" },
    { value: "dark", label: t("theme.dark"), icon: "🌙" },
    { value: "system", label: t("theme.system"), icon: "💻" },
  ];

  const currentIcon =
    theme === "system" ? "💻" : theme === "dark" ? "🌙" : "☀️";

  const currentLabel =
    theme === "system"
      ? t("theme.system")
      : theme === "dark"
      ? t("theme.dark")
      : t("theme.light");

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="true"
        title={`${t("theme.toggle")}: ${currentLabel}`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition cursor-pointer shadow-xs select-none"
      >
        <span className="text-sm leading-none">{currentIcon}</span>
        <span className="hidden sm:inline text-[11px] capitalize">{currentLabel}</span>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-0.5">▾</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => {
            const isSelected = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setTheme(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm leading-none">{opt.icon}</span>
                  <span>{opt.label}</span>
                </div>
                {isSelected && <span className="text-xs font-bold text-sky-500">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
