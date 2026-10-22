"use client";

import { useCallback } from "react";
import { Person, Marriage } from "@/src/types/family";
import { PersonFormData } from "../components/PersonFormModal";
import { CreateMarriageParams } from "@/src/features/marriage/hooks/useMarriageMutations";
import { resetTreeData } from "../utils/resetTreeData";
import { useUIHelper } from "@/src/providers/UIHelperProvider";
import { useTranslation } from "@/src/i18n";

export interface ModalActionsParams {
  familyId?: string;
  isEditor: boolean;
  people: Person[];
  marriages: Marriage[];
  addingParentForChildId: string | null;
  addingSpouseForPersonId: string | null;
  addingSpouseDirection: "left" | "right";
  addingChildTargetMarriageId: string | null;
  editingPersonId: string | null;
  editingPersonSpouseLabel?: string;
  setAddingParentForChildId: (id: string | null) => void;
  setAddingSpouseForPersonId: (id: string | null) => void;
  setAddingChildTargetMarriageId: (id: string | null) => void;
  setEditingPersonId: (id: string | null) => void;
  setIsAddingRootTree: (val: boolean) => void;
  setShowConfirmReset: (val: boolean) => void;
  setIsResetting: (val: boolean) => void;
  addPerson: (data: PersonFormData) => Promise<string>;
  updatePerson: (id: string, data: Partial<PersonFormData>) => Promise<void>;
  deletePerson: (id: string) => Promise<void>;
  createMarriage: (data: CreateMarriageParams) => Promise<string>;
  addChildToMarriage: (marriageId: string, childId: string) => Promise<void>;
  addSpouseToMarriage: (marriageId: string, spouseId: string) => Promise<void>;
  removePersonFromAllMarriages: (personId: string, currentMarriages: Marriage[]) => Promise<void>;
  deleteMarriage: (marriageId: string, currentMarriages: Marriage[]) => Promise<void>;
  updateMarriage?: (marriageId: string, data: Partial<Marriage>) => Promise<void>;
  onResetComplete?: () => void;
}

export function useTreeModalActions({
  familyId,
  isEditor,
  people,
  marriages,
  addingParentForChildId,
  addingSpouseForPersonId,
  addingSpouseDirection,
  addingChildTargetMarriageId,
  editingPersonId,
  editingPersonSpouseLabel,
  setAddingParentForChildId,
  setAddingSpouseForPersonId,
  setAddingChildTargetMarriageId,
  setEditingPersonId,
  setIsAddingRootTree,
  setShowConfirmReset,
  setIsResetting,
  addPerson,
  updatePerson,
  deletePerson,
  createMarriage,
  addChildToMarriage,
  addSpouseToMarriage,
  removePersonFromAllMarriages,
  deleteMarriage,
  updateMarriage,
  onResetComplete,
}: ModalActionsParams) {
  const { handleSuccess, handleError } = useUIHelper();
  const { t } = useTranslation("tree");

  const handleSaveParent = useCallback(
    async (data: { fatherData?: PersonFormData; motherData?: PersonFormData; existingMarriageId?: string }) => {
      if (!addingParentForChildId) return;
      try {
        let fatherId: string | undefined;
        let motherId: string | undefined;
        if (data.fatherData) fatherId = await addPerson({ ...data.fatherData });
        if (data.motherData) motherId = await addPerson({ ...data.motherData });

        if (data.existingMarriageId) {
          const missingSpouseId = fatherId || motherId;
          if (missingSpouseId) await addSpouseToMarriage(data.existingMarriageId, missingSpouseId);
        } else {
          const spouseIds = [fatherId, motherId].filter(Boolean) as string[];
          await createMarriage({
            spouseIds,
            order: 1,
            childrenIds: [addingParentForChildId],
            isPlaceholder: false,
          });
        }
        setAddingParentForChildId(null);
        handleSuccess(t("tree:toastAddParentSuccess"), t("tree:toastAddParentSuccessDesc"));
      } catch (err: unknown) {
        handleError(err, t("tree:toastAddParentError"));
      }
    },
    [addingParentForChildId, addPerson, addSpouseToMarriage, createMarriage, setAddingParentForChildId, handleSuccess, handleError, t]
  );

  const handleSaveSpouse = useCallback(
    async (data: { spouseData: PersonFormData; order: number; orderLabel: string }) => {
      if (!addingSpouseForPersonId) return;
      try {
        const newSpouseId = await addPerson({
          ...data.spouseData,
          spouseLabel: data.orderLabel || undefined,
        });
        await createMarriage({
          spouseIds: [addingSpouseForPersonId, newSpouseId],
          order: data.order,
          orderLabel: data.orderLabel || undefined,
          direction: addingSpouseDirection,
        });
        setAddingSpouseForPersonId(null);
        handleSuccess(t("tree:toastAddSpouseSuccess"));
      } catch (err: unknown) {
        handleError(err, t("tree:toastAddSpouseError"));
      }
    },
    [addingSpouseForPersonId, addingSpouseDirection, addPerson, createMarriage, setAddingSpouseForPersonId, handleSuccess, handleError, t]
  );

  const handleSaveChild = useCallback(
    async (data: PersonFormData) => {
      if (!addingChildTargetMarriageId) return;
      try {
        const targetMarriage = marriages.find((m) => m.id === addingChildTargetMarriageId);
        const childCount = targetMarriage?.childrenIds.length ?? 0;
        const birthOrder = data.birthOrder ?? childCount + 1;
        const newChildId = await addPerson({ ...data, birthOrder });
        await addChildToMarriage(addingChildTargetMarriageId, newChildId);
        setAddingChildTargetMarriageId(null);
        handleSuccess(t("tree:toastAddChildSuccess"));
      } catch (err: unknown) {
        handleError(err, t("tree:toastAddChildError"));
      }
    },
    [addingChildTargetMarriageId, marriages, addPerson, addChildToMarriage, setAddingChildTargetMarriageId, handleSuccess, handleError, t]
  );

  const handleEditSave = useCallback(
    async (data: PersonFormData) => {
      if (!editingPersonId) return;
      try {
        if (editingPersonId.startsWith("placeholder-spouse-")) {
          const marriageId = editingPersonId.replace("placeholder-spouse-", "");
          const newPersonId = await addPerson({
            ...data,
            spouseLabel: data.spouseLabel || editingPersonSpouseLabel,
          });
          await addSpouseToMarriage(marriageId, newPersonId);
        } else {
          await updatePerson(editingPersonId, data);
        }
        setEditingPersonId(null);
        handleSuccess(t("tree:toastSaveEditSuccess"));
      } catch (err: unknown) {
        handleError(err, t("tree:toastSaveEditError"));
      }
    },
    [editingPersonId, editingPersonSpouseLabel, addPerson, addSpouseToMarriage, updatePerson, setEditingPersonId, handleSuccess, handleError, t]
  );

  const handleEditDelete = useCallback(async () => {
    if (!editingPersonId) return;
    try {
      if (editingPersonId.startsWith("placeholder-spouse-")) {
        const marriageId = editingPersonId.replace("placeholder-spouse-", "");
        const target = marriages.find((m) => m.id === marriageId);
        if (target && target.childrenIds.length > 0 && updateMarriage) {
          await updateMarriage(marriageId, { isPlaceholder: false });
        } else {
          await deleteMarriage(marriageId, marriages);
        }
      } else {
        await removePersonFromAllMarriages(editingPersonId, marriages);
        await deletePerson(editingPersonId);
      }
      setEditingPersonId(null);
      handleSuccess(t("tree:toastDeleteSuccess"));
    } catch (err: unknown) {
      handleError(err, t("tree:toastDeleteError"));
    }
  }, [editingPersonId, marriages, updateMarriage, deleteMarriage, removePersonFromAllMarriages, deletePerson, setEditingPersonId, handleSuccess, handleError, t]);

  const handleAddTree = useCallback(
    async (data: PersonFormData) => {
      try {
        await addPerson({ ...data });
        setIsAddingRootTree(false);
        handleSuccess(t("tree:toastInitRootSuccess"), t("tree:toastInitRootSuccessDesc"));
      } catch (err: unknown) {
        handleError(err, t("tree:toastInitRootError"));
      }
    },
    [addPerson, setIsAddingRootTree, handleSuccess, handleError, t]
  );

  const handleResetAllData = useCallback(async () => {
    if (!isEditor) return;
    setIsResetting(true);
    try {
      await resetTreeData(people, marriages, familyId);
      setShowConfirmReset(false);
      onResetComplete?.();
      handleSuccess(t("tree:toastResetSuccess"), t("tree:toastResetSuccessDesc"));
    } catch (err: unknown) {
      handleError(err, t("tree:toastResetError"));
    } finally {
      setIsResetting(false);
    }
  }, [isEditor, people, marriages, familyId, onResetComplete, setIsResetting, setShowConfirmReset, handleSuccess, handleError, t]);


  return {
    handleSaveParent,
    handleSaveSpouse,
    handleSaveChild,
    handleEditSave,
    handleEditDelete,
    handleAddTree,
    handleResetAllData,
  };
}
