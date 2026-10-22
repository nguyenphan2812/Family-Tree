"use client";

import { useTranslation } from "@/src/i18n";

export function TreeSkeleton() {
  const { t } = useTranslation("tree");

  return (
    <div className="relative w-full h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden flex flex-col select-none pointer-events-none transition-colors">
      {/* Background grid dots simulation */}
      <div
        className="absolute inset-0 opacity-30 dark:opacity-20"
        style={{
          backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Top Header Skeleton */}
      <div className="absolute top-4 left-4 right-4 z-40 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-28 rounded-lg bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 animate-pulse" />
          <div className="h-8 w-48 rounded-lg bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 animate-pulse hidden sm:block" />
        </div>

        <div className="flex items-center gap-2 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 shadow-xl">
          <div className="h-4 w-14 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-4 w-3 rounded bg-slate-300 dark:bg-slate-700 animate-pulse" />
          <div className="h-4 w-16 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800 animate-pulse hidden md:block" />
        </div>
      </div>

      {/* Canvas Area with Tree Node Skeletons and Connector Lines */}
      <div className="relative flex-1 flex flex-col items-center justify-center p-8">
        {/* Gen 1: Root Node Skeleton */}
        <div className="flex flex-col items-center">
          <div className="w-48 h-28 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3 flex flex-col items-center justify-between shadow-xl animate-pulse">
            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700/80 mt-0.5" />
            <div className="w-28 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-20 h-2.5 rounded bg-slate-100 dark:bg-slate-850" />
          </div>

          <div className="w-0.5 h-8 bg-slate-300 dark:bg-slate-800 animate-pulse" />
          <div className="w-3.5 h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-md animate-pulse" />
          <div className="w-0.5 h-8 bg-slate-300 dark:bg-slate-800 animate-pulse" />
        </div>

        {/* Horizontal Bus Line Skeleton */}
        <div className="relative w-80 sm:w-110 flex items-center justify-center">
          <div className="w-full h-0.5 bg-slate-300 dark:bg-slate-800 animate-pulse" />
        </div>

        {/* Vertical drops to Gen 2 Children */}
        <div className="w-80 sm:w-110 flex justify-between px-10">
          <div className="w-0.5 h-8 bg-slate-300 dark:bg-slate-800 animate-pulse" />
          <div className="w-0.5 h-8 bg-slate-300 dark:bg-slate-800 animate-pulse" />
        </div>

        {/* Gen 2: Children Node Skeletons */}
        <div className="w-80 sm:w-110 flex justify-between gap-4">
          <div className="w-44 h-26 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3 flex flex-col items-center justify-between shadow-xl animate-pulse">
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700/80" />
            <div className="w-24 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-16 h-2 rounded bg-slate-100 dark:bg-slate-850" />
          </div>

          <div className="w-44 h-26 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3 flex flex-col items-center justify-between shadow-xl animate-pulse">
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700/80" />
            <div className="w-24 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="w-16 h-2 rounded bg-slate-100 dark:bg-slate-850" />
          </div>
        </div>

        {/* Loading status indicator pill */}
        <div className="absolute bottom-10 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-2xl backdrop-blur-md">
          <div className="w-3.5 h-3.5 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
            {t("tree:loadingStructure")}
          </span>
        </div>
      </div>

      {/* MiniMap Placeholder Skeleton at bottom-right */}
      <div className="absolute bottom-6 right-6 w-48 h-32 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-2xl hidden md:flex items-center justify-center animate-pulse">
        <div className="w-12 h-8 rounded bg-slate-200 dark:bg-slate-800/80" />
      </div>
    </div>
  );
}
