import {
  arrayRemove,
  arrayUnion,
  doc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/src/lib/firebase";
import { marriageDoc, marriagesCollection, personDoc } from "@/src/lib/queries";
import { Marriage, MarriageStatus } from "@/src/types/family";

export interface CreateMarriageParams {
  spouseIds: string[];
  order: number;
  status?: MarriageStatus;
  date?: string;
  isPlaceholder?: boolean;
  childrenIds?: string[];
  direction?: "left" | "right";
}

export async function createMarriage(
  params: CreateMarriageParams,
  familyId?: string
): Promise<string> {
  const {
    spouseIds,
    order,
    status = "married",
    date,
    isPlaceholder = false,
    childrenIds = [],
    direction = "right",
  } = params;

  const marriageRef = doc(marriagesCollection(familyId));
  const batch = writeBatch(db);

  batch.set(marriageRef, {
    id: marriageRef.id,
    spouseIds,
    order,
    status,
    date,
    childrenIds,
    isPlaceholder,
    direction,
  });

  for (const personId of spouseIds) {
    batch.update(personDoc(personId, familyId), {
      marriageIds: arrayUnion(marriageRef.id),
    });
  }

  await batch.commit();
  return marriageRef.id;
}

export async function addSpouseToMarriage(
  marriageId: string,
  spouseId: string,
  familyId?: string
): Promise<void> {
  const batch = writeBatch(db);
  batch.update(marriageDoc(marriageId, familyId), {
    spouseIds: arrayUnion(spouseId),
    isPlaceholder: false,
  });
  batch.update(personDoc(spouseId, familyId), {
    marriageIds: arrayUnion(marriageId),
  });
  await batch.commit();
}

export async function addChildToMarriage(
  marriageId: string,
  childId: string,
  familyId?: string
): Promise<void> {
  await updateDoc(marriageDoc(marriageId, familyId), {
    childrenIds: arrayUnion(childId),
  });
}

export async function updateMarriage(
  marriageId: string,
  data: Partial<Marriage>,
  familyId?: string
): Promise<void> {
  await updateDoc(marriageDoc(marriageId, familyId), data);
}

// Removes a person from every marriage they're part of (as spouse or child),
// deleting any marriage that becomes empty of spouses or childless with only 1 spouse.
export async function removePersonFromAllMarriages(
  personId: string,
  allMarriages: { id: string; spouseIds: string[]; childrenIds: string[] }[],
  familyId?: string
): Promise<void> {
  const affected = allMarriages.filter(
    (m) => m.spouseIds.includes(personId) || m.childrenIds.includes(personId)
  );

  if (affected.length === 0) return;

  const batch = writeBatch(db);
  for (const marriage of affected) {
    const newSpouseIds = marriage.spouseIds.filter((id) => id !== personId);
    const newChildrenIds = marriage.childrenIds.filter((id) => id !== personId);

    // If no spouses remain, or if only 1 spouse remains and there are no children,
    // the marriage has no purpose and must be deleted.
    if (
      newSpouseIds.length === 0 ||
      (newSpouseIds.length < 2 && newChildrenIds.length === 0)
    ) {
      batch.delete(marriageDoc(marriage.id, familyId));
      for (const sid of newSpouseIds) {
        batch.update(personDoc(sid, familyId), {
          marriageIds: arrayRemove(marriage.id),
        });
      }
    } else {
      batch.update(marriageDoc(marriage.id, familyId), {
        spouseIds: newSpouseIds,
        childrenIds: newChildrenIds,
        isPlaceholder: false,
      });
    }
  }
  await batch.commit();
}

// Deletes a specific marriage and removes its ID from any spouse documents.
export async function deleteMarriage(
  marriageId: string,
  currentMarriages: { id: string; spouseIds: string[] }[] = [],
  familyId?: string
): Promise<void> {
  const target = currentMarriages.find((m) => m.id === marriageId);
  const batch = writeBatch(db);
  batch.delete(marriageDoc(marriageId, familyId));
  if (target) {
    for (const sid of target.spouseIds) {
      batch.update(personDoc(sid, familyId), {
        marriageIds: arrayRemove(marriageId),
      });
    }
  }
  await batch.commit();
}
