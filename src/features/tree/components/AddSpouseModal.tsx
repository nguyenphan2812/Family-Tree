"use client";

import { useState } from "react";
import { Person, Marriage } from "@/src/types/family";
import { PersonFormData } from "./PersonFormModal";
import { useTranslation } from "@/src/i18n";

interface Props {
  person: Person;
  existingMarriages: Marriage[];
  people: Person[];
  onSubmit: (data: {
    spouseData: PersonFormData;
    order: number;
    orderLabel: string;
  }) => void;
  onCancel: () => void;
}

export function AddSpouseModal({
  person,
  existingMarriages,
  people,
  onSubmit,
  onCancel,
}: Props) {
  const { t } = useTranslation(["tree", "common"]);
  const currentCount = existingMarriages.length;
  const defaultOrder = currentCount + 1;
  const defaultGender = person.gender === "female" ? "male" : "female";

  const [order, setOrder] = useState(defaultOrder);
  const [gender, setGender] = useState<"male" | "female" | "other">(defaultGender);
  const [orderLabel, setOrderLabel] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [deathDate, setDeathDate] = useState("");
  const [bio, setBio] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim()) return;

    onSubmit({
      spouseData: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        deathDate,
        gender,
        bio,
      },
      order,
      orderLabel: orderLabel.trim(),
    });
  }

  const personFullName = `${person.firstName} ${person.lastName}`.trim();

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 w-full max-w-md flex flex-col gap-4 text-slate-900 dark:text-slate-100 shadow-xl"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t("tree:addSpouseModalTitle")}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t("tree:forPerson", { name: personFullName })}
          </p>
        </div>

        {/* Existing Spouses summary */}
        {existingMarriages.length > 0 && (
          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
            <span className="text-slate-500 dark:text-slate-400 block mb-1">
              {t("tree:existingSpousesCount", { count: existingMarriages.length })}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {existingMarriages.map((m) => {
                const spId = m.spouseIds.find((id) => id !== person.id);
                const sp = people.find((p) => p.id === spId);
                const spName = sp ? `${sp.firstName} ${sp.lastName}`.trim() : t("tree:unknownName");
                return (
                  <span
                    key={m.id}
                    className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px]"
                  >
                    #{m.order} {spName} {m.orderLabel ? `(${m.orderLabel})` : ""}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Marriage Order & Label */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
              {t("tree:spouseOrderLabel")}
            </label>
            <input
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200"
              required
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
              {t("tree:spouseLabel")}
            </label>
            <input
              type="text"
              placeholder={t("tree:spouseLabelPlaceholder")}
              value={orderLabel}
              onChange={(e) => setOrderLabel(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200"
            />
          </div>
        </div>

        {/* Spouse Personal Info */}
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder={t("tree:lastNamePlaceholder")}
            value={lastName}
            autoFocus
            onChange={(e) => setLastName(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200"
          />
          <input
            placeholder={t("tree:firstNamePlaceholder")}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-0.5">
              {t("common:gender.label")}
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as "male" | "female" | "other")}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200"
            >
              <option value="female">{t("common:gender.femaleSpouse")}</option>
              <option value="male">{t("common:gender.maleSpouse")}</option>
              <option value="other">{t("common:gender.other")}</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-0.5">
              {t("tree:birthDateLabel")}
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-0.5">
            {t("tree:deathDateIfDeceased")}
          </label>
          <input
            type="date"
            value={deathDate}
            onChange={(e) => setDeathDate(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300"
          />
        </div>

        <textarea
          placeholder={t("tree:bioPlaceholder")}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={2}
          className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200 resize-none"
        />

        <div className="flex gap-2.5 mt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer font-medium transition"
          >
            {t("common:buttons.cancel")}
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs cursor-pointer shadow transition"
          >
            {t("tree:addSpouseSubmit")}
          </button>
        </div>
      </form>
    </div>
  );
}
