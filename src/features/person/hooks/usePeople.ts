"use client";

import { onSnapshot } from "firebase/firestore";
import { getFamilyId, peopleCollection } from "../../../lib/queries";
import { useFirestoreSubscription } from "../../../lib/useFirestoreSubscription";
import { Person } from "../../../types/family";

const EMPTY_PEOPLE: Person[] = [];

export function usePeople(familyId?: string) {
  const {
    data: people,
    loading,
    error,
  } = useFirestoreSubscription<Person[]>(
    getFamilyId(familyId),
    EMPTY_PEOPLE,
    (onNext, onError) =>
      onSnapshot(
        peopleCollection(familyId),
        (snapshot) => onNext(snapshot.docs.map((doc) => doc.data())),
        (err) => {
          console.error("Failed to load people from Firestore:", err);
          onError(err);
        }
      )
  );

  return { people, loading, error };
}
