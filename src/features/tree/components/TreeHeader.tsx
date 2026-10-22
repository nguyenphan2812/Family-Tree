"use client";

import Link from "next/link";
import { User } from "firebase/auth";
import { Person } from "@/src/types/family";
import { TreeSearchBar } from "./TreeSearchBar";
import { ThemeToggle } from "@/src/components/ThemeToggle";
import { LanguageToggle } from "@/src/components/LanguageToggle";
import { useTranslation } from "@/src/i18n";

export interface TreeHeaderProps {
  familyName?: string;
  people: Person[];
  personGenerations: Map<string, number>;
  maxGeneration: number;
  hasCollapsedBranches: boolean;
  isEditor: boolean;
  isViewer?: boolean;
  user: User | null;
  isSigningIn?: boolean;
  onSelectPerson: (personId: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onOpenManageEditors: () => void;
  onOpenReset: () => void;
  onSignIn: () => void;
  onLogOut: () => void;
}

export function TreeHeader({
  familyName,
  people,
  personGenerations,
  maxGeneration,
  hasCollapsedBranches,
  isEditor,
  isViewer,
  user,
  isSigningIn,
  onSelectPerson,
  onExpandAll,
  onCollapseAll,
  onOpenManageEditors,
  onOpenReset,
  onSignIn,
  onLogOut,
}: TreeHeaderProps) {
  const canManageMembers = isEditor || isViewer;
  const { t } = useTranslation(["tree", "auth", "common"]);

  return (
    <div className="absolute top-4 left-4 right-4 z-40 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
      {/* Left: Back to Dashboard & Search Bar */}
      <div className="pointer-events-auto flex items-center gap-2">
        <Link
          href="/"
          className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 backdrop-blur-md shadow-md dark:shadow-xl transition"
          title={t("tree:backTooltip")}
        >
          <span className="text-sm">←</span>
          <span className="font-semibold max-w-[140px] sm:max-w-[200px] truncate">
            {familyName || t("tree:backToDashboard")}
          </span>
        </Link>

        <TreeSearchBar
          people={people}
          personGenerations={personGenerations}
          onSelectPerson={onSelectPerson}
        />
      </div>

      {/* Right: Controls, Stats, Reset & Auth */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />

        <div className="flex items-center gap-2.5 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 shadow-md dark:shadow-xl backdrop-blur-md text-xs text-slate-600 dark:text-slate-300">
          <span className="font-medium text-slate-900 dark:text-slate-100">{t("tree:peopleCount", { count: people.length })}</span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span className="font-medium text-amber-600 dark:text-amber-300">{t("tree:generationCount", { count: maxGeneration })}</span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          {hasCollapsedBranches ? (
            <button
              onClick={onExpandAll}
              className="text-sky-600 dark:text-sky-400 hover:underline text-[11px] cursor-pointer"
            >
              {t("tree:expandAll")}
            </button>
          ) : (
            <button
              onClick={onCollapseAll}
              className="text-slate-500 dark:text-slate-400 hover:underline text-[11px] cursor-pointer"
            >
              {t("tree:collapseBranches")}
            </button>
          )}

          {/* Member management */}
          {canManageMembers && (
            <>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <button
                onClick={onOpenManageEditors}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/90 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-700/80 text-indigo-700 dark:text-indigo-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition"
                title={t("tree:manageMembersTooltip")}
              >
                {t("tree:manageMembers")}
              </button>
            </>
          )}

          {/* Reset (Editors only) */}
          {isEditor && (
            <>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <button
                onClick={onOpenReset}
                className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/90 dark:hover:bg-red-900 border border-red-200 dark:border-red-700/80 text-red-700 dark:text-red-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition"
                title={t("tree:resetTooltip")}
              >
                {t("tree:resetTree")}
              </button>
            </>
          )}

          <span className="text-slate-300 dark:text-slate-600">•</span>
          {!user ? (
            isSigningIn ? (
              <button
                disabled
                className="px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-950/80 border border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 font-medium text-[11px] flex items-center gap-1 cursor-wait animate-pulse"
              >
                <span className="w-2.5 h-2.5 border-2 border-sky-500 dark:border-sky-400 border-t-transparent rounded-full animate-spin" />
                {t("auth:connecting")}
              </button>
            ) : (
              <button
                onClick={onSignIn}
                className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium text-[11px] flex items-center gap-1 cursor-pointer shadow-xs transition"
              >
                {t("auth:signInHeader")}
              </button>
            )
          ) : (
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${
                  isEditor
                    ? "text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800"
                    : isViewer
                    ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800"
                    : "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                }`}
              >
                {isEditor ? t("common:roles.editor") : isViewer ? t("common:roles.viewer") : t("common:roles.guest")}
              </span>
              <span className="text-[11px] text-slate-700 dark:text-slate-300 truncate max-w-[120px] sm:max-w-[160px]">
                {user.email}
              </span>
              <button
                onClick={onLogOut}
                className="text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 underline cursor-pointer ml-0.5"
              >
                {t("auth:exit")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
