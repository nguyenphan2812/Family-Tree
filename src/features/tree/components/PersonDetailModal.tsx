"use client";

import Image from "next/image";
import { Person, Marriage } from "@/src/types/family";
import { useTranslation } from "@/src/i18n";

interface Props {
  person: Person;
  generation?: number;
  people: Person[];
  marriages: Marriage[];
  onClose: () => void;
}

export function PersonDetailModal({ person, generation, people, marriages, onClose }: Props) {
  const { t } = useTranslation(["tree", "common"]);
  const isMale = person.gender === "male";
  const isFemale = person.gender === "female";
  const isPlaceholder = Boolean(person.isPlaceholder);

  const displayName = isPlaceholder
    ? (person.firstName || person.lastName
        ? `${person.firstName} ${person.lastName}`.trim()
        : `${isMale ? t("common:gender.maleSpouse") : t("common:gender.femaleSpouse")} (${t("tree:unknownName")})`)
    : person.lastName
    ? `${person.lastName} ${person.firstName}`
    : person.firstName;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return t("tree:unknownDate");
    const parts = dateStr.split("-");
    return parts.length === 3 && parts[0] && parts[1] && parts[2]
      ? `${parts[2]}/${parts[1]}/${parts[0]}`
      : dateStr;
  };

  const getAgeText = () => {
    if (!person.birthDate) return null;
    const birthYear = new Date(person.birthDate).getFullYear();
    if (isNaN(birthYear)) return null;

    if (person.deathDate) {
      const deathYear = new Date(person.deathDate).getFullYear();
      return !isNaN(deathYear) && deathYear >= birthYear
        ? t("tree:ageDeceased", { age: deathYear - birthYear })
        : null;
    }
    const currentAge = new Date().getFullYear() - birthYear;
    return currentAge >= 0 && currentAge <= 125 ? t("tree:ageLiving", { age: currentAge }) : null;
  };

  const ageText = getAgeText();
  const parentMarriage = marriages.find((m) => m.childrenIds.includes(person.id));
  const parents = parentMarriage
    ? parentMarriage.spouseIds
        .map((pId) => people.find((p) => p.id === pId))
        .filter((p): p is Person => Boolean(p))
    : [];

  const myMarriages = marriages
    .filter((m) => m.spouseIds.includes(person.id))
    .sort((a, b) => a.order - b.order);

  const genderBadgeClass = isMale
    ? "bg-sky-50 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800"
    : isFemale
    ? "bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";

  const avatarBorderClass = isMale
    ? "border-sky-500 shadow-sky-900/30"
    : isFemale
    ? "border-rose-400 shadow-rose-900/30"
    : "border-slate-400 dark:border-slate-500 shadow-slate-900/30";

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-lg flex flex-col gap-5 text-slate-900 dark:text-slate-100 shadow-2xl animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">📜</span>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t("tree:memberDetailTitle")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("tree:memberDetailDesc")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common:buttons.close")}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-sm cursor-pointer transition"
          >
            ✕
          </button>
        </div>

        {/* Profile Card */}
        <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 flex items-center justify-center bg-slate-100 dark:bg-slate-900 shadow-md shrink-0 ${avatarBorderClass}`}>
            {person.photoURL ? (
              <Image src={person.photoURL} alt={displayName} width={112} height={112} unoptimized className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl select-none">{isPlaceholder ? "👤" : isMale ? "👨" : isFemale ? "👩" : "👤"}</span>
            )}
          </div>

          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              {generation && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40">
                  {t("tree:generationOrdinal", { gen: generation })}
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${genderBadgeClass}`}>
                {t(`common:gender.${person.gender || "other"}`)}
              </span>
              {person.spouseLabel && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {person.spouseLabel}
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight break-words">
              {displayName}
            </h3>

            {ageText && (
              <div className="text-xs text-amber-600 dark:text-amber-400 font-medium">{ageText}</div>
            )}
          </div>
        </div>

        {/* Key Information Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 flex flex-col gap-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">{t("tree:birthDateLabel")}</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {formatDate(person.birthDate)}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800/80 flex flex-col gap-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">{t("tree:deathDateLabel")}</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {person.deathDate ? formatDate(person.deathDate) : t("tree:livingOrUnknown")}
            </span>
          </div>
        </div>

        {/* Bio / Biography */}
        {person.bio && person.bio.trim() && (
          <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 flex flex-col gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium">{t("tree:bioLabel")}</span>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {person.bio}
            </p>
          </div>
        )}

        {/* Lineage & Family Members */}
        <div className="bg-slate-50 dark:bg-slate-950/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 flex flex-col gap-3 text-xs">
          <span className="text-slate-800 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center gap-1.5">
            <span>🌳</span>
            <span>{t("tree:familyRelations")}</span>
          </span>

          {/* Parents */}
          <div className="flex flex-col gap-1">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">{t("tree:parentsLabel")}</span>
            {parents.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {parents.map((parent) => (
                  <span
                    key={parent.id}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs"
                  >
                    {parent.lastName ? `${parent.lastName} ${parent.firstName}` : parent.firstName}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-slate-400 dark:text-slate-500 italic">{t("tree:noParentsInfo")}</span>
            )}
          </div>

          {/* Spouses & Children */}
          {myMarriages.length > 0 ? (
            <div className="flex flex-col gap-2 mt-1">
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">{t("tree:marriagesAndChildren")}</span>
              <div className="flex flex-col gap-2">
                {myMarriages.map((m) => {
                  const spouseId = m.spouseIds.find((id) => id !== person.id);
                  const spouse = spouseId ? people.find((p) => p.id === spouseId) : null;
                  const children = m.childrenIds
                    .map((cId) => people.find((p) => p.id === cId))
                    .filter((p): p is Person => Boolean(p));

                  const spouseName = spouse
                    ? spouse.lastName
                      ? `${spouse.lastName} ${spouse.firstName}`
                      : spouse.firstName
                    : t("tree:unknownName");

                  return (
                    <div
                      key={m.id}
                      className="p-2 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-medium">
                        <span>💍</span>
                        <span>{spouseName}</span>
                        {m.orderLabel && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 px-1.5 py-0.2 rounded">
                            {m.orderLabel}
                          </span>
                        )}
                      </div>

                      {children.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1 pl-4 text-[11px] text-slate-600 dark:text-slate-300">
                          <span className="text-slate-400 dark:text-slate-500">
                            {t("tree:childrenCount", { count: children.length })}
                          </span>
                          {children.map((c) => (
                            <span
                              key={c.id}
                              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300"
                            >
                              {c.lastName ? `${c.lastName} ${c.firstName}` : c.firstName}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="pl-4 text-[11px] text-slate-400 dark:text-slate-500 italic">
                          {t("tree:noChildrenRecorded")}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1 mt-1">
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">{t("tree:marriagesLabel")}</span>
              <span className="text-slate-400 dark:text-slate-500 italic">{t("tree:noMarriagesInfo")}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition"
          >
            {t("common:buttons.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
