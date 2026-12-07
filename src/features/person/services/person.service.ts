import { addDoc, deleteDoc, deleteField, updateDoc } from "firebase/firestore";
import { peopleCollection, personDoc } from "@/src/lib/queries";
import { Person } from "@/src/types/family";

export type NewPerson = Omit<
  Person,
  "id" | "marriageIds" | "createdBy" | "createdAt" | "updatedAt"
>;

export async function createPerson(
  data: NewPerson,
  createdBy = "unknown",
  familyId?: string
): Promise<string> {
  const now = Date.now();
  const docRef = await addDoc(peopleCollection(familyId), {
    ...data,
    id: "",
    marriageIds: [],
    createdBy,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function updatePerson(
  personId: string,
  data: Partial<Person>,
  familyId?: string
): Promise<void> {
  const cleanData: Record<string, unknown> = {
    updatedAt: Date.now(),
  };

  for (const [key, value] of Object.entries(data)) {
    if (key === "id") continue;
    cleanData[key] = value === undefined ? deleteField() : value;
  }

  await updateDoc(personDoc(personId, familyId), cleanData);
}

export async function deletePerson(
  personId: string,
  familyId?: string
): Promise<void> {
  await deleteDoc(personDoc(personId, familyId));
}
