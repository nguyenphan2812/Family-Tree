"use client";

import { useState, useMemo, useEffect } from "react";
import { useUserFamilies } from "../hooks/useUserFamilies";
import { useAuth } from "@/src/features/auth/hooks/useAuth";
import { useTranslation } from "@/src/i18n";
import { FamilyCard } from "./FamilyCard";
import { FamilyCardSkeleton } from "./FamilyCardSkeleton";
import { TreeSkeleton } from "@/src/features/tree/components/TreeSkeleton";
import { CreateFamilyModal } from "./CreateFamilyModal";
import { ThemeToggle } from "@/src/components/ThemeToggle";
import { LanguageToggle } from "@/src/components/LanguageToggle";

export function FamilyDashboard() {
  const { families, loading, user } = useUserFamilies();
  const { signIn, logOut, isSigningIn } = useAuth();
  const { t, i18n } = useTranslation(["dashboard", "auth", "common"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [openingTreeId, setOpeningTreeId] = useState<string | null>(null);

  useEffect(() => {
    document.title = t("common:meta.appTitle");
  }, [i18n.language, t]);

  const filteredFamilies = useMemo(() => {
    if (!searchQuery.trim()) return families;
    const query = searchQuery.toLowerCase().trim();
    return families.filter(
      (f) =>
        f.name.toLowerCase().includes(query) ||
        (f.description && f.description.toLowerCase().includes(query))
    );
  }, [families, searchQuery]);

  if (openingTreeId) {
    return <TreeSkeleton />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-sky-500/30 transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌳</span>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
                {t("dashboard:appTitle")}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-400 border border-sky-300 dark:border-sky-800/60 font-medium">
                  {t("dashboard:multiTree")}
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t("dashboard:appSubtitle")}</p>
            </div>
          </div>

          {/* Controls & Auth */}
          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-2.5 bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-full pl-3 pr-1.5 py-1 text-xs">
                <span className="text-slate-700 dark:text-slate-300 font-medium text-[11px] max-w-[150px] sm:max-w-[180px] truncate">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={logOut}
                  className="px-2.5 py-1 rounded-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-[11px] font-medium transition cursor-pointer"
                >
                  {t("auth:signOut")}
                </button>
              </div>
            ) : isSigningIn ? (
              <button
                type="button"
                disabled
                className="px-4 py-2 rounded-xl bg-sky-100 dark:bg-sky-950/80 border border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 font-medium text-xs cursor-wait flex items-center gap-1.5 animate-pulse"
              >
                <span className="w-3.5 h-3.5 border-2 border-sky-500 dark:border-sky-400 border-t-transparent rounded-full animate-spin" />
                {t("auth:connecting")}
              </button>
            ) : (
              <button
                type="button"
                onClick={signIn}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs shadow-md shadow-sky-600/20 transition cursor-pointer flex items-center gap-1.5"
              >
                {t("auth:signInGoogle")}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8">
        {!user ? (
          /* Logged out state */
          <div className="py-20 flex flex-col items-center text-center max-w-lg mx-auto">
            <div className="w-20 h-20 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-4xl shadow-xl dark:shadow-2xl mb-6">
              🌳
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3">
              {t("dashboard:welcomeTitle")}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
              {t("dashboard:welcomeDesc")}
            </p>
            {isSigningIn ? (
              <button
                type="button"
                disabled
                className="px-6 py-3 rounded-2xl bg-sky-100 dark:bg-sky-950/80 border border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 font-semibold text-sm cursor-wait flex items-center gap-2 animate-pulse"
              >
                <span className="w-4 h-4 border-2 border-sky-500 dark:border-sky-400 border-t-transparent rounded-full animate-spin" />
                {t("auth:connectingHero")}
              </button>
            ) : (
              <button
                type="button"
                onClick={signIn}
                className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-xl shadow-sky-600/25 transition cursor-pointer flex items-center gap-2"
              >
                {t("auth:signInHero")}
              </button>
            )}
          </div>
        ) : loading ? (
          /* Loading state: Cards Skeleton Grid */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800/80">
              <div className="space-y-1.5">
                <div className="h-6 w-44 rounded-md bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 animate-pulse" />
                <div className="h-3.5 w-60 rounded bg-slate-200 dark:bg-slate-900 animate-pulse" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <FamilyCardSkeleton />
              <FamilyCardSkeleton />
              <FamilyCardSkeleton />
            </div>
          </div>
        ) : (
          /* Logged in state with trees list */
          <div className="space-y-6">
            {/* Search and stats bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800/80">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("dashboard:yourTrees")}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t("dashboard:accessCount", { count: families.length })}
                </p>
              </div>

              {families.length > 0 && (
                <div className="relative w-full sm:w-72">
                  <input
                    type="text"
                    placeholder={t("dashboard:searchPlaceholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3.5 py-2 pl-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-500 transition shadow-xs"
                  />
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400 dark:text-slate-500">🔍</span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={t("common:buttons.close")}
                      className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Families Cards Grid */}
            {filteredFamilies.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredFamilies.map((family) => (
                  <FamilyCard
                    key={family.id}
                    family={family}
                    currentUserEmail={user.email}
                    onSelect={() => setOpeningTreeId(family.id)}
                  />
                ))}
              </div>
            ) : families.length > 0 ? (
              <div className="py-16 text-center text-slate-500 dark:text-slate-400 text-xs">
                {t("dashboard:noResults", { query: searchQuery })}
              </div>
            ) : (
              /* Empty state: No families added yet */
              <div className="py-20 flex flex-col items-center text-center max-w-md mx-auto">
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-3xl mb-4 shadow-sm">
                  🌱
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  {t("dashboard:emptyTitle")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                  {t("dashboard:emptyDesc")}
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs shadow-lg shadow-sky-600/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  {t("dashboard:createFirstTree")}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) at bottom-right */}
      {user && (
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="fixed bottom-8 right-8 z-40 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-medium text-sm px-5 py-3.5 rounded-full shadow-2xl shadow-sky-500/30 flex items-center gap-2 cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 border border-sky-400/30"
          title={t("dashboard:createTreeTooltip")}
        >
          <span className="text-lg leading-none">+</span>
          <span>{t("dashboard:createTreeBtn")}</span>
        </button>
      )}

      {/* Modal: Create new family */}
      {showCreateModal && (
        <CreateFamilyModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}
