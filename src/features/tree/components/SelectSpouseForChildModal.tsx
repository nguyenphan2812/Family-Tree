"use client";

import { Person, Marriage } from "@/src/types/family";
import { useTranslation } from "@/src/i18n";

interface Props {
  parentPerson: Person;
  marriages: Marriage[];
  people: Person[];
  onSelectMarriage: (marriageId: string) => void;
  onAddSpouseFirst: () => void;
  onCancel: () => void;
}

export function SelectSpouseForChildModal({
  parentPerson,
  marriages,
  people,
  onSelectMarriage,
  onAddSpouseFirst,
  onCancel,
}: Props) {
  const { t } = useTranslation(["tree", "common"]);
  const personMap = new Map(people.map((p) => [p.id, p]));
  const parentFullName = `${parentPerson.firstName} ${parentPerson.lastName}`.trim();

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 w-full max-w-sm flex flex-col gap-4 text-slate-900 dark:text-slate-100 shadow-xl"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t("tree:selectSpouseForChildTitle")}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t("tree:selectSpouseForChildDesc", { name: parentFullName })}
          </p>
        </div>

        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
          {marriages.map((m) => {
            const spouseId = m.spouseIds.find((id) => id !== parentPerson.id);
            const spouse = spouseId ? personMap.get(spouseId) : undefined;
            const spouseName = spouse
              ? `${spouse.firstName} ${spouse.lastName}`.trim()
              : t("tree:unknownName");
            const title =
              m.orderLabel ||
              (m.order ? t("tree:spouseNumber", { order: m.order }) : t("tree:marriageUnionDefault"));
            const childCount = m.childrenIds.length;

            return (
              <button
                key={m.id}
                onClick={() => onSelectMarriage(m.id)}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-left transition-all cursor-pointer group"
              >
                <div>
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-300 flex items-center gap-1.5">
                    <span>{spouse?.gender === "female" ? "👰" : "🤵"}</span>
                    <span>{spouseName}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {title} •{" "}
                    <span className="text-amber-600 dark:text-amber-300 font-medium">
                      {t("tree:childrenCountSimple", { count: childCount })}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-slate-400 group-hover:text-sky-500 font-bold">
                  ➔
                </span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={onAddSpouseFirst}
            className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 text-xs font-medium transition cursor-pointer"
          >
            {t("tree:addSpouseFirstBtn")}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-1.5 text-center text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            {t("common:buttons.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
