"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Node,
  Edge,
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
} from "@xyflow/react";
import { usePeople } from "@/src/features/person/hooks/usePeople";
import { usePersonMutations } from "@/src/features/person/hooks/usePersonMutations";
import { useMarriages } from "@/src/features/marriage/hooks/useMarriages";
import { useMarriageMutations } from "@/src/features/marriage/hooks/useMarriageMutations";
import { useIsEditor } from "@/src/features/auth/hooks/useIsEditor";
import { useAuth } from "@/src/features/auth/hooks/useAuth";
import { buildGraph } from "../utils/buildGraph";
import { PersonNode } from "./PersonNode";
import { UnionNode } from "./UnionNode";
import { TreeContext } from "../context/TreeContext";
import { TreeHeader } from "./TreeHeader";
import { TreeModals } from "./TreeModals";
import { TreeEmptyState } from "./TreeEmptyState";
import { TreeSkeleton } from "./TreeSkeleton";
import { layoutGraph, PERSON_NODE_WIDTH, PERSON_NODE_HEIGHT } from "../utils/layoutGraph";
import { Person } from "@/src/types/family";
import { FamilyEdge } from "./FamilyEdge";
import { computeKinshipMap } from "../utils/kinship";
import { useTreeHighlight } from "../hooks/useTreeHighlight";
import { useTreeModals } from "../hooks/useTreeModals";
import { useTheme } from "@/src/providers/ThemeProvider";
import { useTranslation } from "@/src/i18n";

const nodeTypes = { person: PersonNode, union: UnionNode };
const edgeTypes = { smoothstep: FamilyEdge, straight: FamilyEdge, family: FamilyEdge };

export interface TreeCanvasProps {
  familyId?: string;
}

function TreeCanvasInner({ familyId }: TreeCanvasProps) {
  const { t, i18n } = useTranslation(["tree", "common"]);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { people, loading: peopleLoading, error: peopleError } = usePeople(familyId);
  const { marriages, error: marriagesError } = useMarriages(familyId);
  const { addPerson, updatePerson, deletePerson } = usePersonMutations(familyId);
  const {
    createMarriage, addChildToMarriage, addSpouseToMarriage,
    updateMarriage, removePersonFromAllMarriages, deleteMarriage,
  } = useMarriageMutations(familyId);
  const { isEditor, isViewer, hasAccess, family, loading: accessLoading, user } = useIsEditor(familyId);
  const { signIn, logOut, isSigningIn } = useAuth();
  const { fitView, setCenter } = useReactFlow();
  const initialFitDoneRef = useRef(false);

  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [isCompactMode, setIsCompactMode] = useState(false);
  const [collapsedMarriageIds, setCollapsedMarriageIds] = useState<Set<string>>(new Set());
  const [hoveredUnionId, setHoveredUnionId] = useState<string | null>(null);
  const [hoveredPersonId, setHoveredPersonId] = useState<string | null>(null);

  const kinshipMap = useMemo(
    () => computeKinshipMap(hoveredPersonId, people, marriages, i18n.language),
    [hoveredPersonId, people, marriages, i18n.language]
  );

  const { graphNodes, graphEdges, personGenerations } = useMemo(() => {
    const { nodes: rawNodes, edges: rawEdges, personGenerations: pGen } = buildGraph(
      people, marriages, { collapsedMarriageIds, isCollapsed: isCompactMode }
    );
    return { graphNodes: rawNodes, graphEdges: rawEdges, personGenerations: pGen };
  }, [people, marriages, collapsedMarriageIds, isCompactMode]);

  useEffect(() => {
    let isCancelled = false;
    layoutGraph(graphNodes, graphEdges, { isCollapsed: isCompactMode }).then(
      ({ nodes: positionedNodes, edges: positionedEdges }) => {
        if (!isCancelled) {
          setNodes(positionedNodes);
          setEdges(positionedEdges);
        }
      }
    );
    return () => { isCancelled = true; };
  }, [graphNodes, graphEdges, isCompactMode]);

  const { displayNodes, displayEdges } = useTreeHighlight({
    nodes, edges, marriages, hoveredUnionId, hoveredPersonId,
  });

  const modals = useTreeModals({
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
    onResetComplete: () => setSelectedPersonId(null),
  });

  useEffect(() => {
    if (nodes.length > 0 && !initialFitDoneRef.current && !selectedPersonId) {
      initialFitDoneRef.current = true;
      const timeout = setTimeout(() => fitView({ padding: 0.35, duration: 400 }), 150);
      return () => clearTimeout(timeout);
    }
  }, [nodes.length, selectedPersonId, fitView]);

  const handleSelectPerson = useCallback((personId: string) => {
    setSelectedPersonId(personId);
    const target = nodes.find((n) => n.id === personId);
    if (target) {
      setCenter(
        target.position.x + PERSON_NODE_WIDTH / 2,
        target.position.y + PERSON_NODE_HEIGHT / 2,
        { zoom: 1.1, duration: 600 }
      );
    }
  }, [nodes, setCenter]);

  const handleToggleCollapseMarriage = useCallback((mId: string) => {
    setIsCompactMode(false);
    setCollapsedMarriageIds((prev) => {
      const next = new Set(prev);
      if (next.has(mId)) next.delete(mId);
      else next.add(mId);
      return next;
    });
  }, []);

  const handleCollapseAll = useCallback(() => {
    setIsCompactMode(true);
  }, []);

  const handleExpandAll = useCallback(() => {
    setIsCompactMode(false);
    setCollapsedMarriageIds(new Set());
  }, []);

  const maxGeneration = useMemo(() => {
    let max = 1;
    for (const gen of personGenerations.values()) if (gen > max) max = gen;
    return max;
  }, [personGenerations]);

  const treeContextValue = useMemo(
    () => ({
      isEditor,
      onEditPerson: modals.setEditingPersonId,
      onViewPerson: modals.setViewingPersonId,
      onAddParent: modals.handleOpenAddParent,
      onAddSpouse: modals.handleOpenAddSpouse,
      onAddChildToPerson: modals.handleOpenAddChildToPerson,
      onAddChildToMarriage: modals.handleOpenAddChildToMarriage,
      onToggleCollapseMarriage: handleToggleCollapseMarriage,
      onSelectPerson: handleSelectPerson,
      onRequireAuth: signIn,
      hoveredUnionId,
      hoveredPersonId,
      setHoveredUnionId,
      setHoveredPersonId,
      selectedPersonId,
      kinshipMap,
    }),
    [
      isEditor,
      modals.setEditingPersonId,
      modals.setViewingPersonId,
      modals.handleOpenAddParent,
      modals.handleOpenAddSpouse,
      modals.handleOpenAddChildToPerson,
      modals.handleOpenAddChildToMarriage,
      handleToggleCollapseMarriage,
      handleSelectPerson,
      signIn,
      hoveredUnionId,
      hoveredPersonId,
      selectedPersonId,
      kinshipMap,
    ]
  );

  if (accessLoading || peopleLoading) {
    return <TreeSkeleton />;
  }

  if (user && !hasAccess && familyId) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950 text-slate-300 p-4">
        <div className="flex flex-col items-center gap-3 text-center max-w-sm bg-slate-900 border border-amber-800/80 p-6 rounded-2xl shadow-xl">
          <span className="text-3xl">🔒</span>
          <h2 className="text-base font-semibold text-amber-300">{t("tree:noAccessTitle")}</h2>
          <p className="text-xs text-slate-400">
            {t("tree:noAccessDesc", { email: user.email })}
          </p>
          <Link href="/" className="px-4 py-2 mt-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs text-white font-medium">
            ← {t("tree:backToDashboard")}
          </Link>
        </div>
      </div>
    );
  }

  if (peopleError || marriagesError || peopleLoading || people.length === 0) {
    return (
      <TreeEmptyState
        peopleLoading={peopleLoading}
        peopleError={peopleError}
        marriagesError={marriagesError}
        user={user}
        isEditor={isEditor}
        isAddingRootTree={modals.isAddingRootTree}
        onStartAddRootTree={() => modals.setIsAddingRootTree(true)}
        onCancelAddRootTree={() => modals.setIsAddingRootTree(false)}
        onSaveRootTree={modals.handleAddTree}
        onSignIn={signIn}
        onLogOut={logOut}
      />
    );
  }

  return (
    <TreeContext.Provider value={treeContextValue}>
      <div className="relative w-full h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-200">
        <TreeHeader
          familyName={family?.name}
          people={people}
          personGenerations={personGenerations}
          maxGeneration={maxGeneration}
          hasCollapsedBranches={isCompactMode || collapsedMarriageIds.size > 0}
          isEditor={isEditor}
          isViewer={isViewer}
          user={user}
          isSigningIn={isSigningIn}
          onSelectPerson={handleSelectPerson}
          onExpandAll={handleExpandAll}
          onCollapseAll={handleCollapseAll}
          onOpenManageEditors={() => modals.setShowManageEditors(true)}
          onOpenReset={() => modals.setShowConfirmReset(true)}
          onSignIn={signIn}
          onLogOut={logOut}
        />

        <ReactFlow
          nodes={displayNodes}
          edges={displayEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          minZoom={0.1}
          maxZoom={2}
        >
          <Background color={isDark ? "#334155" : "#cbd5e1"} gap={24} size={1} />
          <Controls className="bg-white! dark:bg-slate-900! border-slate-300! dark:border-slate-700! text-slate-800! dark:text-slate-200!" />
          <MiniMap
            pannable
            zoomable
            position="bottom-right"
            bgColor={isDark ? "#090d16" : "#f8fafc"}
            maskColor={isDark ? "rgba(2, 6, 23, 0.75)" : "rgba(241, 245, 249, 0.75)"}
            maskStrokeColor="#38bdf8"
            maskStrokeWidth={2}
            nodeBorderRadius={3}
            nodeStrokeColor="#1e293b"
            nodeStrokeWidth={1}
            nodeColor={(n) => {
              if (n.type === "union") return (n.data as { color?: string })?.color || "#eab308";
              const p = (n.data as { person?: Person })?.person;
              if (p?.isPlaceholder) return "#f59e0b";
              if (p?.gender === "female") return "#fb7185";
              return "#38bdf8";
            }}
            onNodeClick={(_event, node) => {
              if (node.type === "person") handleSelectPerson(node.id);
            }}
            className="rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900"
            style={{ width: 220, height: 160 }}
          />
        </ReactFlow>

        <TreeModals
          familyId={familyId}
          isEditor={isEditor}
          people={people}
          marriages={marriages}
          modals={modals}
        />
      </div>
    </TreeContext.Provider>
  );
}

export function TreeCanvas({ familyId }: TreeCanvasProps) {
  return (
    <ReactFlowProvider>
      <TreeCanvasInner familyId={familyId} />
    </ReactFlowProvider>
  );
}