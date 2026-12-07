"use client";

import Link from "next/link";
import { Family } from "@/src/types/family";
import { useTranslation } from "@/src/i18n";

export interface FamilyCardProps {
  family: Family;
  currentUserEmail?: string | null;
  onSelect?: () => void;
}

export function FamilyCard({ family, currentUserEmail, onSelect }: FamilyCardProps) {
  const { t } = useTranslation(["dashboard", "common"]);
  const email = (currentUserEmail ?? "").toLowerCase().trim();
  const isEditor = family.editorEmails.map((e) => e.toLowerCase().trim()).includes(email);
  const isViewer = family.viewerEmails.map((e) => e.toLowerCase().trim()).includes(email);
  const totalMembers = family.memberEmails?.length || family.editorEmails.length + (family.viewerEmails?.length || 0);

  return (
    <Link
      href={`/tree/${family.id}`}
      onClick={onSelect}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 shadow-md hover:shadow-xl dark:shadow-lg dark:hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/50 cursor-pointer"
    >
      {/* Decorative top accent glow */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all duration-300 pointer-events-none" />

      {/* Top section: Tree avatar / Badge & Role */}
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="w-13 h-13 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-950 border border-slate-300 dark:border-slate-700/80 flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition-transform duration-200">
          🌳
        </div>

        <div>
          {isEditor ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-300 dark:bg-emerald-950/80 dark:border-emerald-700/60 dark:text-emerald-300 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              {t("common:roles.editor")}
            </span>
          ) : isViewer ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 shadow-xs">
              👁️ {t("common:roles.viewer")}
            </span>
          ) : null}
        </div>
      </div>

      {/* Bottom section: Title & Details */}
      <div className="space-y-2 mt-auto">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors line-clamp-1">
          {family.name || t("common:meta.defaultFamilyName")}
        </h3>

        {family.description ? (
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {family.description}
          </p>
        ) : (
          <p className="text-xs text-slate-400 dark:text-slate-500 italic">
            {t("dashboard:defaultDesc")}
          </p>
        )}

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{t("dashboard:membersCount", { count: totalMembers })}</span>
          <span className="text-sky-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 font-medium">
            {t("dashboard:openTree")}
          </span>
        </div>
      </div>
    </Link>
  );
}
