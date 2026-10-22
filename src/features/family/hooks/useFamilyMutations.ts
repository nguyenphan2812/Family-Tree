"use client";

import { doc, setDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { familiesCollection, familyDoc } from "@/src/lib/queries";
import { useAuth } from "@/src/features/auth/hooks/useAuth";
import { useTranslation } from "@/src/i18n";

export interface CreateFamilyParams {
  name: string;
  description?: string;
}

export function useFamilyMutations() {
  const { user } = useAuth();
  const { t } = useTranslation("dashboard");

  async function createFamily({ name, description = "" }: CreateFamilyParams): Promise<string> {
    if (!user || !user.email) {
      throw new Error(t("loginRequiredToCreate"));
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      throw new Error(t("treeNameRequired"));
    }

    const userEmail = user.email.toLowerCase().trim();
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

  async function addMemberToFamily(
    familyId: string,
    email: string,
    role: "editor" | "viewer" = "viewer",
    isCurrentEditor: boolean = true
  ) {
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

  async function removeMemberFromFamily(familyId: string, email: string) {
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

  return {
    createFamily,
    addMemberToFamily,
    removeMemberFromFamily,
  };
}
