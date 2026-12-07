"use client";

import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import viCommon from "./locales/vi/common.json";
import viDashboard from "./locales/vi/dashboard.json";
import viTree from "./locales/vi/tree.json";
import viAuth from "./locales/vi/auth.json";

import enCommon from "./locales/en/common.json";
import enDashboard from "./locales/en/dashboard.json";
import enTree from "./locales/en/tree.json";
import enAuth from "./locales/en/auth.json";

export const SUPPORTED_LOCALES = ["vi", "en"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_STORAGE_KEY = "ft:locale:v1";

export const NAMESPACES = ["common", "dashboard", "tree", "auth"] as const;

function getStoredLocale(): SupportedLocale {
  if (typeof window === "undefined") return "vi";
  try {
    const item = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (item === "vi" || item === "en") return item;
    if (window.navigator?.language?.startsWith("en")) return "en";
  } catch {
    // localStorage unavailable
  }
  return "vi";
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    fallbackLng: "vi",
    supportedLngs: SUPPORTED_LOCALES as unknown as string[],
    lng: getStoredLocale(),
    defaultNS: "common",
    ns: NAMESPACES as unknown as string[],
    resources: {
      vi: {
        common: viCommon,
        dashboard: viDashboard,
        tree: viTree,
        auth: viAuth,
      },
      en: {
        common: enCommon,
        dashboard: enDashboard,
        tree: enTree,
        auth: enAuth,
      },
    },
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
  });
}

export function syncDocumentLang(locale: string) {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.cookie = `ft_locale=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export async function setLocale(locale: SupportedLocale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // localStorage unavailable
  }
  await i18n.changeLanguage(locale);
  syncDocumentLang(locale);
}

// Initial sync
if (typeof window !== "undefined") {
  syncDocumentLang(i18n.language || "vi");
  i18n.on("languageChanged", syncDocumentLang);
}

export { default as i18n } from "i18next";
export { useTranslation } from "react-i18next";
export default i18n;

