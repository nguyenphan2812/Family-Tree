"use client";

import { onSnapshot, or, query, where } from "firebase/firestore";
import { familiesCollection } from "@/src/lib/queries";
import { useFirestoreSubscription } from "@/src/lib/useFirestoreSubscription";
import { Family } from "@/src/types/family";
import { useAuth } from "@/src/features/auth/hooks/useAuth";

const EMPTY_FAMILIES: Family[] = [];

export function useUserFamilies() {
  const { user, loading: authLoading } = useAuth();
  const userEmail =
    !authLoading && user?.email ? user.email.toLowerCase().trim() : null;

  const {
    data: families,
    loading: subLoading,
    error,
  } = useFirestoreSubscription<Family[]>(
    userEmail,
    EMPTY_FAMILIES,
    (onNext, onError) => {
      const q = query(
        familiesCollection(),
        or(
          where("memberEmails", "array-contains", userEmail!),
          where("editorEmails", "array-contains", userEmail!),
          where("viewerEmails", "array-contains", userEmail!)
        )
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const docs = snapshot.docs.map((d) => d.data());
          docs.sort(
            (a, b) =>
              (b.updatedAt ?? b.createdAt ?? 0) -
              (a.updatedAt ?? a.createdAt ?? 0)
          );
          onNext(docs);
        },
        (err) => {
          console.error("Failed to load user families from Firestore:", err);
          onError(err);
        }
      );
    }
  );

  const loading = authLoading || subLoading;

  return { families, loading, error, user };
}
