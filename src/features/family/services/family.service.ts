import {
  arrayRemove,
  arrayUnion,
  doc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { familiesCollection, familyDoc } from "@/src/lib/queries";

export interface CreateFamilyParams {
  name: string;
  description?: string;
}

export async function createFamily(
  { name, description = "" }: CreateFamilyParams,
  creatorEmail: string
): Promise<string> {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Family name is required");
  }

  const userEmail = creatorEmail.toLowerCase().trim();
  if (!userEmail) {
    throw new Error("Creator email is required");
  }

  const newDocRef = doc(familiesCollection());
  const now = Date.now();

  await setDoc(newDocRef, {
    id: newDocRef.id,
    name: trimmedName,
    description: description.trim(),
    editorEmails: [userEmail],
    viewerEmails: [],
    memberEmails: [userEmail],
    createdBy: userEmail,
    createdAt: now,
    updatedAt: now,
  });

  return newDocRef.id;
}

export async function addMemberToFamily(
  familyId: string,
  email: string,
  role: "editor" | "viewer" = "viewer",
  isCurrentEditor = true
): Promise<void> {
  const cleanEmail = email.toLowerCase().trim();
  if (!cleanEmail) return;

  const ref = familyDoc(familyId);
  if (role === "editor") {
    await updateDoc(ref, {
      editorEmails: arrayUnion(cleanEmail),
      viewerEmails: arrayRemove(cleanEmail),
      memberEmails: arrayUnion(cleanEmail),
      updatedAt: Date.now(),
    });
  } else {
    const payload: Record<string, unknown> = {
      viewerEmails: arrayUnion(cleanEmail),
      memberEmails: arrayUnion(cleanEmail),
      updatedAt: Date.now(),
    };
    if (isCurrentEditor) {
      payload.editorEmails = arrayRemove(cleanEmail);
    }
    await updateDoc(ref, payload);
  }
}

export async function removeMemberFromFamily(
  familyId: string,
  email: string
): Promise<void> {
  const cleanEmail = email.toLowerCase().trim();
  if (!cleanEmail) return;

  const ref = familyDoc(familyId);
  await updateDoc(ref, {
    editorEmails: arrayRemove(cleanEmail),
    viewerEmails: arrayRemove(cleanEmail),
    memberEmails: arrayRemove(cleanEmail),
    updatedAt: Date.now(),
  });
}
