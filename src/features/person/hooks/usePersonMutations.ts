"use client";

import { useCallback } from "react";
import { Person } from "@/src/types/family";
import { useAuth } from "@/src/features/auth/hooks/useAuth";
import {
  createPerson,
  deletePerson as deletePersonService,
  NewPerson,
  updatePerson as updatePersonService,
} from "../services/person.service";

export function usePersonMutations(familyId?: string) {
  const { user } = useAuth();
  const createdBy = user?.email ?? "unknown";

  const addPerson = useCallback(
    (data: NewPerson) => createPerson(data, createdBy, familyId),
    [createdBy, familyId]
  );

  const updatePerson = useCallback(
    (personId: string, data: Partial<Person>) =>
      updatePersonService(personId, data, familyId),
    [familyId]
  );

  const deletePerson = useCallback(
    (personId: string) => deletePersonService(personId, familyId),
    [familyId]
  );

  return { addPerson, updatePerson, deletePerson };
}
