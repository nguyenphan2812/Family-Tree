"use client";

import { useState, useMemo, useCallback } from "react";
import { Node } from "@xyflow/react";
import { Person, Marriage } from "@/src/types/family";
import { PersonFormData } from "../components/PersonFormModal";
import { CreateMarriageParams } from "@/src/features/marriage/hooks/useMarriageMutations";
import { selectModalEntities } from "./treeModalSelectors";
import { useTreeModalActions } from "./treeModalActions";

export interface UseTreeModalsProps {
  familyId?: string;
  people: Person[];
  marriages: Marriage[];
  graphNodes: Node[];
  personGenerations: Map<string, number>;
  isEditor: boolean;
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

export function useTreeModals({
  familyId,
  people,
  marriages,
  graphNodes,
  personGenerations,
  isEditor,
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
}: UseTreeModalsProps) {
  // Modal active IDs and states
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [viewingPersonId, setViewingPersonId] = useState<string | null>(null);
  const [addingParentForChildId, setAddingParentForChildId] = useState<string | null>(null);
  const [addingSpouseForPersonId, setAddingSpouseForPersonId] = useState<string | null>(null);
  const [addingSpouseDirection, setAddingSpouseDirection] = useState<"left" | "right">("right");
  const [selectingSpouseForChildParentId, setSelectingSpouseForChildParentId] = useState<string | null>(null);
  const [addingChildTargetMarriageId, setAddingChildTargetMarriageId] = useState<string | null>(null);
  const [isAddingRootTree, setIsAddingRootTree] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [showManageEditors, setShowManageEditors] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // 1. Upward Expansion: Thêm Cha / Mẹ
  const handleOpenAddParent = useCallback((childPersonId: string) => {
    setAddingParentForChildId(childPersonId);
  }, []);

  // 2. Sideways Expansion: Thêm Phối ngẫu
  const handleOpenAddSpouse = useCallback((personId: string, direction: "left" | "right" = "right") => {
    setAddingSpouseForPersonId(personId);
    setAddingSpouseDirection(direction);
  }, []);

  // 3. Downward Expansion: Thêm Con
  const handleOpenAddChildToMarriage = useCallback((marriageId: string) => {
    setAddingChildTargetMarriageId(marriageId);
  }, []);

  const handleOpenAddChildToPerson = useCallback(
    (parentPersonId: string) => {
      const personMarriages = marriages
        .filter((m) => m.spouseIds.includes(parentPersonId))
        .sort((a, b) => a.order - b.order);

      if (personMarriages.length === 0) {
        createMarriage({
          spouseIds: [parentPersonId],
          order: 1,
          isPlaceholder: false,
        }).then((newMId: string) => {
          setAddingChildTargetMarriageId(newMId);
        });
      } else if (personMarriages.length === 1) {
        setAddingChildTargetMarriageId(personMarriages[0].id);
      } else {
        setSelectingSpouseForChildParentId(parentPersonId);
      }
    },
    [marriages, createMarriage]
  );

  // Computed modal entities
  const entities = useMemo(
    () =>
      selectModalEntities({
        people,
        marriages,
        graphNodes,
        personGenerations,
        editingPersonId,
        viewingPersonId,
        addingParentForChildId,
        addingSpouseForPersonId,
        selectingSpouseForChildParentId,
        addingChildTargetMarriageId,
      }),
    [
      people,
      marriages,
      graphNodes,
      personGenerations,
      editingPersonId,
      viewingPersonId,
      addingParentForChildId,
      addingSpouseForPersonId,
      selectingSpouseForChildParentId,
      addingChildTargetMarriageId,
    ]
  );

  // Mutation action handlers with custom toast feedback
  const actions = useTreeModalActions({
    familyId,
    isEditor,
    people,
    marriages,
    addingParentForChildId,
    addingSpouseForPersonId,
    addingSpouseDirection,
    addingChildTargetMarriageId,
    editingPersonId,
    editingPersonSpouseLabel: entities.editingPerson?.spouseLabel,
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
  });

  return {
    editingPersonId,
    setEditingPersonId,
    viewingPersonId,
    setViewingPersonId,
    addingParentForChildId,
    setAddingParentForChildId,
    addingSpouseForPersonId,
    setAddingSpouseForPersonId,
    addingSpouseDirection,
    selectingSpouseForChildParentId,
    setSelectingSpouseForChildParentId,
    addingChildTargetMarriageId,
    setAddingChildTargetMarriageId,
    isAddingRootTree,
    setIsAddingRootTree,
    showConfirmReset,
    setShowConfirmReset,
    showManageEditors,
    setShowManageEditors,
    isResetting,
    handleOpenAddParent,
    handleOpenAddSpouse,
    handleOpenAddChildToMarriage,
    handleOpenAddChildToPerson,
    ...actions,
    ...entities,
  };
}

export type UseTreeModalsResult = ReturnType<typeof useTreeModals>;
