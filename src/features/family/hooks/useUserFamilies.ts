"use client";

import { useEffect, useState } from "react";
import { onSnapshot, query, where, or } from "firebase/firestore";
import { familiesCollection } from "@/src/lib/queries";
import { Family } from "@/src/types/family";
import { useAuth } from "@/src/features/auth/hooks/useAuth";

export function useUserFamilies() {
  const { user, loading: authLoading } = useAuth();
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (authLoading || !user || !user.email) return;

    const userEmail = user.email.toLowerCase().trim();
    const q = query(
      familiesCollection(),
      or(
        where("memberEmails", "array-contains", userEmail),
        where("editorEmails", "array-contains", userEmail),
        where("viewerEmails", "array-contains", userEmail)
      )
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => d.data());
        docs.sort((a, b) => (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0));
        setFamilies(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Failed to load user families from Firestore:", err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  const activeFamilies = user && user.email ? families : [];
  const activeLoading = authLoading || (Boolean(user?.email) && loading);

  return { families: activeFamilies, loading: activeLoading, error, user };
}
