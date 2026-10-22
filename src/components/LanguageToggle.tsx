"use client";

import { useTranslation, setLocale, type SupportedLocale } from "@/src/i18n";

export function LanguageToggle() {
  const { i18n, t } = useTranslation("common");
  const currentLang = (i18n.language?.startsWith("en") ? "en" : "vi") as SupportedLocale;

  const toggleLanguage = () => {
    const nextLocale: SupportedLocale = currentLang === "vi" ? "en" : "vi";
    void setLocale(nextLocale);
  };

  const label = currentLang === "vi" ? t("language.vi") : t("language.en");

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      title={`${t("language.toggle")}: ${label}`}
      aria-label={`${t("language.toggle")}: ${label}`}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition cursor-pointer shadow-xs select-none"
    >
      <span className="text-sm leading-none">{currentLang === "vi" ? "🇻🇳" : "🇬🇧"}</span>
      <span className="text-[11px] font-semibold uppercase">{currentLang}</span>
    </button>
  );
}
