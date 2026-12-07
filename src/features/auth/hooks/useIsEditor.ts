"use client";

import { onSnapshot } from "firebase/firestore";
import { familyDoc, getFamilyId } from "../../../lib/queries";
import { useFirestoreSubscription } from "../../../lib/useFirestoreSubscription";
import { useAuth } from "./useAuth";
import { Family, FamilyRole } from "../../../types/family";

export function useIsEditor(familyId?: string) {
  const { user, loading: authLoading } = useAuth();
  const userEmail = (user?.email ?? "").toLowerCase().trim();
  const key =
    !authLoading && user
      ? `${getFamilyId(familyId)}:${user.uid}:${userEmail}`
      : null;

  const { data: family, loading: subLoading } =
    useFirestoreSubscription<Family | null>(key, null, (onNext, onError) =>
      onSnapshot(
        familyDoc(familyId),
        (snap) => onNext(snap.exists() ? snap.data() : null),
        (err) => {
          console.error("Failed to load family access status:", err);
          onError(err);
        }
      )
    );

  const editorEmails = (family?.editorEmails ?? []).map((e) =>
    e.toLowerCase().trim()
  );
  const viewerEmails = (family?.viewerEmails ?? []).map((e) =>
    e.toLowerCase().trim()
  );

  const role: FamilyRole =
    !family || !user
      ? null
      : editorEmails.includes(userEmail)
        ? "editor"
        : viewerEmails.includes(userEmail)
          ? "viewer"
          : null;

  const isEditor = role === "editor";
  const isViewer = role === "viewer";
  const hasAccess = isEditor || isViewer;
  const loading = authLoading || subLoading;

  return {
    isEditor,
    isViewer,
    hasAccess,
    role,
    family,
    loading,
    user,
  };
}
