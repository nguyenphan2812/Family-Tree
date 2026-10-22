"use client";

import { useTranslation } from "@/src/i18n";

interface GenderSelectorProps {
  gender: "male" | "female" | "other";
  onChange: (gender: "male" | "female" | "other") => void;
}

export function GenderSelector({ gender, onChange }: GenderSelectorProps) {
  const { t } = useTranslation("common");

  return (
    <div>
      <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
        {t("gender.label")}
      </label>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onChange("male")}
          className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
            gender === "male"
              ? "bg-sky-50 dark:bg-sky-500/20 border-sky-300 dark:border-sky-400 text-sky-700 dark:text-sky-200 ring-1 ring-sky-400/50 shadow-xs"
              : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <span>👨</span>
          <span>{t("gender.male")}</span>
        </button>
        <button
          type="button"
          onClick={() => onChange("female")}
          className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
            gender === "female"
              ? "bg-rose-50 dark:bg-rose-500/20 border-rose-300 dark:border-rose-400 text-rose-700 dark:text-rose-200 ring-1 ring-rose-400/50 shadow-xs"
              : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <span>👩</span>
          <span>{t("gender.female")}</span>
        </button>
        <button
          type="button"
          onClick={() => onChange("other")}
          className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
            gender === "other"
              ? "bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-500 text-slate-800 dark:text-slate-200 ring-1 ring-slate-400/50"
              : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <span>👤</span>
          <span>{t("gender.other")}</span>
        </button>
      </div>
    </div>
  );
}
