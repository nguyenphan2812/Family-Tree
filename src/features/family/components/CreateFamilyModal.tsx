"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFamilyMutations } from "../hooks/useFamilyMutations";
import { useUIHelper } from "@/src/providers/UIHelperProvider";
import { useTranslation } from "@/src/i18n";

export interface CreateFamilyModalProps {
  onClose: () => void;
}

export function CreateFamilyModal({ onClose }: CreateFamilyModalProps) {
  const router = useRouter();
  const { createFamily } = useFamilyMutations();
  const { handleSuccess, handleError } = useUIHelper();
  const { t } = useTranslation(["dashboard", "common"]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError(t("dashboard:treeNamePlaceholder"));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const familyId = await createFamily({
        name: name.trim(),
        description: description.trim(),
      });
      handleSuccess(t("dashboard:createSuccess"), name.trim());
      onClose();
      router.push(`/tree/${familyId}`);
    } catch (err: unknown) {
      console.error("Failed to create family:", err);
      const msg = err instanceof Error ? err.message : t("dashboard:createFailed");
      setError(msg);
      handleError(err, t("dashboard:createFailed"));
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 w-full max-w-md shadow-2xl relative text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌱</span>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t("dashboard:createModalTitle")}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t("dashboard:createModalSubtitle")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common:buttons.close")}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg cursor-pointer p-1"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-700/80 rounded-xl text-xs text-red-600 dark:text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t("dashboard:treeNameLabel")} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder={t("dashboard:treeNamePlaceholder")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t("dashboard:descLabel")}
            </label>
            <textarea
              rows={3}
              placeholder={t("dashboard:descPlaceholder")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition cursor-pointer disabled:opacity-50"
            >
              {t("common:buttons.cancel")}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium shadow-md shadow-sky-600/20 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t("dashboard:creating")}
                </>
              ) : (
                t("dashboard:createTreeBtn")
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
