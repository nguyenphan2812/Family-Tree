import { Node, Edge } from "@xyflow/react";

export const PERSON_NODE_WIDTH = 136;
export const PERSON_NODE_HEIGHT = 144;
export const UNION_NODE_SIZE = 28;

export interface LayoutOptions {
  isCollapsed?: boolean;
}

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

export const SIBLING_GAP = 20;
export const CLUSTER_GAP = 56;
export const SPOUSE_UNION_GAP = 18;
export const VERTICAL_TIER_GAP = 96;

export const CENTERED_HANDLE_STYLE = {
  opacity: 0,
  width: 0,
  height: 0,
  minWidth: 0,
  minHeight: 0,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  border: "none",
  pointerEvents: "none" as const,
};
