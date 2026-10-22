import { collection, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { personConverter, marriageConverter, familyConverter } from "../lib/firestore-converters";

export function getFamilyId(familyId?: string): string {
  if (familyId) return familyId;
  const envFamilyId = process.env.NEXT_PUBLIC_FAMILY_ID;
  if (!envFamilyId) {
    return "phan-family";
  }
  return envFamilyId;
}

export function familiesCollection() {
  return collection(db, "families").withConverter(familyConverter);
}

export function familyDoc(familyId?: string) {
  return doc(db, "families", getFamilyId(familyId)).withConverter(familyConverter);
}

export function peopleCollection(familyId?: string) {
  return collection(db, "families", getFamilyId(familyId), "people").withConverter(personConverter);
}

export function marriagesCollection(familyId?: string) {
  return collection(db, "families", getFamilyId(familyId), "marriages").withConverter(marriageConverter);
}

export function personDoc(personId: string, familyId?: string) {
  return doc(db, "families", getFamilyId(familyId), "people", personId).withConverter(personConverter);
}

export function marriageDoc(marriageId: string, familyId?: string) {
  return doc(db, "families", getFamilyId(familyId), "marriages", marriageId).withConverter(marriageConverter);
}