"use client";

import { useCallback } from "react";
import { Marriage } from "@/src/types/family";
import {
  addChildToMarriage as addChildToMarriageService,
  addSpouseToMarriage as addSpouseToMarriageService,
  createMarriage as createMarriageService,
  CreateMarriageParams,
  deleteMarriage as deleteMarriageService,
  removePersonFromAllMarriages as removePersonFromAllMarriagesService,
  updateMarriage as updateMarriageService,
} from "../services/marriage.service";

export type { CreateMarriageParams };

export function useMarriageMutations(familyId?: string) {
  const createMarriage = useCallback(
    (params: CreateMarriageParams) => createMarriageService(params, familyId),
    [familyId]
  );

  const addSpouseToMarriage = useCallback(
    (marriageId: string, spouseId: string) =>
      addSpouseToMarriageService(marriageId, spouseId, familyId),
    [familyId]
  );

  const addChildToMarriage = useCallback(
    (marriageId: string, childId: string) =>
      addChildToMarriageService(marriageId, childId, familyId),
    [familyId]
  );

  const updateMarriage = useCallback(
    (marriageId: string, data: Partial<Marriage>) =>
      updateMarriageService(marriageId, data, familyId),
    [familyId]
  );

  const removePersonFromAllMarriages = useCallback(
    (
      personId: string,
      allMarriages: { id: string; spouseIds: string[]; childrenIds: string[] }[]
    ) => removePersonFromAllMarriagesService(personId, allMarriages, familyId),
    [familyId]
  );

  const deleteMarriage = useCallback(
    (
      marriageId: string,
      currentMarriages: { id: string; spouseIds: string[] }[] = []
    ) => deleteMarriageService(marriageId, currentMarriages, familyId),
    [familyId]
  );

  return {
    createMarriage,
    addSpouseToMarriage,
    addChildToMarriage,
    updateMarriage,
    removePersonFromAllMarriages,
    deleteMarriage,
  };
}
