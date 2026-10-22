"use client";

export function FamilyCardSkeleton() {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 shadow-sm dark:shadow-lg select-none pointer-events-none">
      {/* Top section: Avatar box & Role badge */}
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="w-13 h-13 rounded-xl bg-slate-200 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/60 animate-pulse" />
        <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800/60 animate-pulse" />
      </div>

      {/* Bottom section: Title & Description */}
      <div className="space-y-2.5 mt-auto">
        <div className="h-5 w-3/4 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded bg-slate-200/80 dark:bg-slate-800/60 animate-pulse" />
          <div className="h-3 w-4/6 rounded bg-slate-200/60 dark:bg-slate-800/40 animate-pulse" />
        </div>

        {/* Footer meta */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800/60 animate-pulse" />
          <div className="h-3.5 w-14 rounded bg-slate-200 dark:bg-slate-800/70 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
