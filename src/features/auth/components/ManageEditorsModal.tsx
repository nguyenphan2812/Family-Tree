"use client";

import { useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { familyDoc, getFamilyId } from "@/src/lib/queries";
import { getFirestoreErrorKey } from "@/src/lib/firestore-error";
import { useFirestoreSubscription } from "@/src/lib/useFirestoreSubscription";
import { useAuth } from "../hooks/useAuth";
import { useFamilyMutations } from "@/src/features/family/hooks/useFamilyMutations";
import { Family, FamilyRole } from "@/src/types/family";
import { useUIHelper } from "@/src/providers/UIHelperProvider";
import { useTranslation } from "@/src/i18n";

interface Props {
  familyId?: string;
  isEditor?: boolean;
  onClose: () => void;
}

export function ManageEditorsModal({ familyId, isEditor = false, onClose }: Props) {
  const { user } = useAuth();
  const { addMemberToFamily, removeMemberFromFamily } = useFamilyMutations();
  const { handleSuccess, handleError, showWarning } = useUIHelper();
  const { t } = useTranslation(["auth", "common"]);
  const currentFamilyId = getFamilyId(familyId);

  const [newEmail, setNewEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState<"editor" | "viewer">("viewer");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const {
    data: familyData,
    loading,
    error: loadError,
  } = useFirestoreSubscription<Family | null>(
    currentFamilyId,
    null,
    (onNext, onError) =>
      onSnapshot(
        familyDoc(currentFamilyId),
        (snapshot) => onNext(snapshot.data() ?? null),
        (err) => {
          console.error("Failed to load members:", err);
          onError(err);
        }
      )
  );

  const editorEmails = familyData?.editorEmails ?? [];
  const viewerEmails = familyData?.viewerEmails ?? [];
  const displayedStatus =
    statusMessage ??
    (loadError ? { type: "error" as const, text: t("auth:loadMembersError") } : null);

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = newEmail.toLowerCase().trim();
    if (!cleanEmail) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatusMessage({ type: "error", text: t("auth:enterValidEmail") });
      return;
    }

    if (!isEditor && selectedRole === "editor") {
      setStatusMessage({ type: "error", text: t("auth:onlyEditorCanGrantEditor") });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      await addMemberToFamily(currentFamilyId, cleanEmail, selectedRole, isEditor);
      setNewEmail("");
      const roleText = selectedRole === "editor" ? t("auth:roleEditor") : t("auth:roleViewer");
      const msg = t("auth:addSuccess", { email: cleanEmail, role: roleText });
      setStatusMessage({ type: "success", text: msg });
      handleSuccess(msg);
    } catch (err: unknown) {
      console.error("Failed to add member:", err);
      const firebaseErr = err as { message?: string };
      const errorMsg =
        getFirestoreErrorKey(err) === "permissionDenied"
          ? t("auth:permissionDenied")
          : firebaseErr?.message || t("auth:removeMemberFailed");
      setStatusMessage({ type: "error", text: errorMsg });
      handleError(err, errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemoveMember(emailToRemove: string, role: "editor" | "viewer") {
    if (!isEditor) return;
    if (role === "editor" && editorEmails.length <= 1) {
      const msg = t("auth:keepAtLeastOneEditor");
      setStatusMessage({ type: "error", text: msg });
      showWarning(msg);
      return;
    }

    const isCurrent = user?.email && user.email.toLowerCase().trim() === emailToRemove.toLowerCase().trim();
    if (isCurrent && !confirm(t("auth:confirmRemoveSelf"))) return;

    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      await removeMemberFromFamily(currentFamilyId, emailToRemove);
      const msg = t("auth:removeMemberSuccess", { email: emailToRemove });
      setStatusMessage({ type: "success", text: msg });
      handleSuccess(msg);
    } catch (err: unknown) {
      const errorMsg = (err as { message?: string })?.message || t("auth:removeMemberFailed");
      setStatusMessage({ type: "error", text: errorMsg });
      handleError(err, errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md flex flex-col gap-4 text-slate-900 dark:text-slate-100 shadow-2xl animate-in zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span>👥</span>
              <span>{t("auth:manageMembersModalTitle")}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t("auth:manageMembersModalSubtitle")}
            </p>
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

        {displayedStatus && (
          <div
            className={`px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
              displayedStatus.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
            }`}
          >
            <span>{displayedStatus.text}</span>
            {statusMessage && (
              <button
                onClick={() => setStatusMessage(null)}
                aria-label={t("common:buttons.close")}
                className="text-xs opacity-70 hover:opacity-100 cursor-pointer ml-2"
              >
                ✕
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleAddMember} className="flex flex-col gap-2">
          <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
            {t("auth:addMemberLabel")}
          </label>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder={t("auth:addEmailPlaceholder")}
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              disabled={isSubmitting}
              className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 transition disabled:opacity-50"
            />
            {isEditor ? (
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as FamilyRole & string)}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700/80 rounded-xl px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
              >
                <option value="viewer">{t("auth:roleViewer")}</option>
                <option value="editor">{t("auth:roleEditor")}</option>
              </select>
            ) : (
              <span className="px-2.5 py-2 bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs rounded-xl flex items-center">
                {t("auth:roleViewer")}
              </span>
            )}
            <button
              type="submit"
              disabled={isSubmitting || !newEmail.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs cursor-pointer shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
            >
              <span>+</span>
              <span>{t("common:buttons.create")}</span>
            </button>
          </div>
          {!isEditor && (
            <p className="text-[10px] text-slate-500">
              {t("auth:viewerNotice")}
            </p>
          )}
        </form>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            <span>{t("auth:currentMembers", { count: editorEmails.length + viewerEmails.length })}</span>
            {loading && <span className="text-[10px] text-slate-400">{t("common:buttons.loading")}</span>}
          </div>

          <div className="max-h-52 overflow-y-auto flex flex-col gap-1.5 pr-1">
            {editorEmails.length === 0 && viewerEmails.length === 0 && !loading ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 italic">
                {t("auth:emptyMembers")}
              </div>
            ) : (
              [
                ...editorEmails.map((email) => ({ email, role: "editor" as const })),
                ...viewerEmails.map((email) => ({ email, role: "viewer" as const })),
              ].map(({ email, role }) => {
                const isCurrentUser = user?.email && user.email.toLowerCase().trim() === email.toLowerCase().trim();
                const isItemEditor = role === "editor";
                return (
                  <div
                    key={`${role}-${email}`}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 transition text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-sm">{isItemEditor ? "👑" : "👤"}</span>
                      <span className="text-slate-800 dark:text-slate-200 truncate">{email}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-medium border shrink-0 ${
                          isItemEditor
                            ? "bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60"
                            : "bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                        }`}
                      >
                        {isItemEditor ? t("auth:roleEditor") : t("auth:roleViewer")}
                      </span>
                      {isCurrentUser && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 shrink-0">
                          {t("auth:you")}
                        </span>
                      )}
                    </div>

                    {isEditor && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(email, role)}
                        disabled={isSubmitting}
                        title={t("auth:removeMemberTitle", { email })}
                        aria-label={t("auth:removeMemberTitle", { email })}
                        className="text-slate-400 hover:text-rose-500 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer transition text-xs shrink-0"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition"
          >
            {t("common:buttons.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
