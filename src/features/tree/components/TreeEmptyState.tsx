"use client";

import Link from "next/link";
import { User } from "firebase/auth";
import { useTranslation } from "@/src/i18n";
import { ThemeToggle } from "@/src/components/ThemeToggle";
import { LanguageToggle } from "@/src/components/LanguageToggle";
import { PersonFormModal, PersonFormData } from "./PersonFormModal";
import { TreeSkeleton } from "./TreeSkeleton";

export interface TreeEmptyStateProps {
  peopleLoading: boolean;
  peopleError: Error | null;
  marriagesError: Error | null;
  user: User | null;
  isEditor: boolean;
  isAddingRootTree: boolean;
  onStartAddRootTree: () => void;
  onCancelAddRootTree: () => void;
  onSaveRootTree: (data: PersonFormData) => Promise<void>;
  onSignIn: () => void;
  onLogOut: () => void;
}

export function TreeEmptyState({
  peopleLoading,
  peopleError,
  marriagesError,
  user,
  isEditor,
  isAddingRootTree,
  onStartAddRootTree,
  onCancelAddRootTree,
  onSaveRootTree,
  onSignIn,
  onLogOut,
}: TreeEmptyStateProps) {
  const { t } = useTranslation(["tree", "auth"]);

  if (peopleError || marriagesError) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-300 p-4 transition-colors">
        <div className="flex flex-col items-center gap-3 text-center max-w-sm bg-white dark:bg-slate-900 border border-red-300 dark:border-red-800/80 p-6 rounded-2xl shadow-xl">
          <span className="text-3xl">⚠️</span>
          <h2 className="text-base font-semibold text-red-600 dark:text-red-300">
            {t("tree:loadErrorTitle")}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {peopleError?.message || marriagesError?.message || t("tree:loadErrorDesc")}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 mt-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 cursor-pointer font-medium transition"
          >
            {t("tree:reloadBtn")}
          </button>
        </div>
      </div>
    );
  }

  if (peopleLoading) {
    return <TreeSkeleton />;
  }

  return (
    <div className="relative h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-300 p-4 transition-colors">
      {/* Top Navigation Bar: Back & Theme/Lang Toggles */}
      <div className="absolute top-4 left-4 z-40">
        <Link
          href="/"
          className="px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 shadow-sm transition"
        >
          <span>←</span>
          <span>{t("tree:backToDashboard")}</span>
        </Link>
      </div>

      <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      {!user ? (
        <div className="flex flex-col items-center gap-4 text-center max-w-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-xs">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shadow-inner">
            🌳
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t("tree:emptyTreeTitle")}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              {t("tree:emptyTreeDesc")}
            </p>
          </div>
          <button
            onClick={onSignIn}
            className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs shadow-lg cursor-pointer transition flex items-center gap-2"
          >
            {t("auth:signInHero")}
          </button>
        </div>
      ) : isEditor ? (
        <div className="flex flex-col items-center gap-4 text-center max-w-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-xs">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl shadow-inner">
            🌳
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {t("tree:emptyTreeTitle")}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {t("tree:loggedInEditor", { email: user.email })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onStartAddRootTree}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-lg cursor-pointer transition"
            >
              {t("tree:createRootBtn")}
            </button>
            <button
              onClick={onLogOut}
              className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs cursor-pointer transition"
            >
              {t("auth:signOut")}
            </button>
          </div>
          {isAddingRootTree && (
            <PersonFormModal
              title={t("tree:rootAncestorModalTitle")}
              subtitle={t("tree:rootAncestorModalSubtitle")}
              submitLabel={t("tree:createRootSubmit")}
              onSubmit={onSaveRootTree}
              onCancel={onCancelAddRootTree}
            />
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center max-w-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-xs">
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            {t("tree:notEditorNotice", { email: user.email })}
          </p>
          <button
            onClick={onLogOut}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs cursor-pointer transition"
          >
            {t("tree:switchAccount")}
          </button>
        </div>
      )}
    </div>
  );
}
