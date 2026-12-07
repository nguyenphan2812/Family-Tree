"use client";

import { useCallback } from "react";
import { useAuth } from "@/src/features/auth/hooks/useAuth";
import { useTranslation } from "@/src/i18n";
import {
  addMemberToFamily,
  createFamily as createFamilyService,
  CreateFamilyParams,
  removeMemberFromFamily,
} from "../services/family.service";

export type { CreateFamilyParams };

export function useFamilyMutations() {
  const { user } = useAuth();
  const { t } = useTranslation("dashboard");

  const createFamily = useCallback(
    async ({ name, description = "" }: CreateFamilyParams): Promise<string> => {
      if (!user || !user.email) {
        throw new Error(t("loginRequiredToCreate"));
      }

      const trimmedName = name.trim();
      if (!trimmedName) {
        throw new Error(t("treeNameRequired"));
      }

      return createFamilyService(
        { name: trimmedName, description },
        user.email
      );
    },
    [user, t]
  );

  return {
    createFamily,
    addMemberToFamily,
    removeMemberFromFamily,
  };
}
