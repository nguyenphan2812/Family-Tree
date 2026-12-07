"use client";

import { onSnapshot } from "firebase/firestore";
import { getFamilyId, marriagesCollection } from "../../../lib/queries";
import { useFirestoreSubscription } from "../../../lib/useFirestoreSubscription";
import { Marriage } from "../../../types/family";

const EMPTY_MARRIAGES: Marriage[] = [];

export function useMarriages(familyId?: string) {
  const {
    data: marriages,
    loading,
    error,
  } = useFirestoreSubscription<Marriage[]>(
    getFamilyId(familyId),
    EMPTY_MARRIAGES,
    (onNext, onError) =>
      onSnapshot(
        marriagesCollection(familyId),
        (snapshot) => onNext(snapshot.docs.map((doc) => doc.data())),
        (err) => {
          console.error("Failed to load marriages from Firestore:", err);
          onError(err);
        }
      )
  );

  return { marriages, loading, error };
}
