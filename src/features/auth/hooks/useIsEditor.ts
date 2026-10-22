"use client";

import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { familyDoc } from "../../../lib/queries";
import { useAuth } from "./useAuth";
import { Family, FamilyRole } from "../../../types/family";

export function useIsEditor(familyId?: string) {
  const { user, loading: authLoading } = useAuth();
  const [family, setFamily] = useState<Family | null>(null);
  const [role, setRole] = useState<FamilyRole>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading || !user) return;

    const unsubscribe = onSnapshot(
      familyDoc(familyId),
      (snap) => {
        if (!snap.exists()) {
          setFamily(null);
          setRole(null);
          setChecking(false);
          return;
        }

        const data = snap.data();
        setFamily(data);

        const userEmail = (user.email ?? "").toLowerCase().trim();
        const editorEmails = (data.editorEmails ?? []).map((e) => e.toLowerCase().trim());
        const viewerEmails = (data.viewerEmails ?? []).map((e) => e.toLowerCase().trim());

        if (editorEmails.includes(userEmail)) {
          setRole("editor");
        } else if (viewerEmails.includes(userEmail)) {
          setRole("viewer");
        } else {
          setRole(null);
        }
        setChecking(false);
      },
      (err) => {
        console.error("Failed to load family access status:", err);
        setFamily(null);
        setRole(null);
        setChecking(false);
      }
    );

    return () => unsubscribe();
  }, [user, authLoading, familyId]);

  const activeFamily = user ? family : null;
  const activeRole = user ? role : null;
  const isEditor = activeRole === "editor";
  const isViewer = activeRole === "viewer";
  const hasAccess = isEditor || isViewer;
  const loading = authLoading || (Boolean(user) && checking);

  return {
    isEditor,
    isViewer,
    hasAccess,
    role: activeRole,
    family: activeFamily,
    loading,
    user,
  };
}