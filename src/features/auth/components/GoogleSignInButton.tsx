"use client";

import { useAuth } from "../hooks/useAuth";
import { useTranslation } from "@/src/i18n";

export function GoogleSignInButton() {
  const { signIn, loading } = useAuth();
  const { t } = useTranslation("auth");

  return (
    <button
      onClick={() => signIn()}
      disabled={loading}
      className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer disabled:opacity-50"
    >
      {t("auth:signInGoogle")}
    </button>
  );
}