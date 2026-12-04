"use client";

import {
  EdgeProps,
  BaseEdge,
  getSmoothStepPath,
  getStraightPath,
  Position,
  useInternalNode,
  InternalNode,
} from "@xyflow/react";

function getNodeCenter(node: InternalNode | undefined): { x: number; y: number } | null {
  if (!node) return null;
  const width = node.measured?.width ?? node.initialWidth ?? node.width ?? 0;
  const height = node.measured?.height ?? node.initialHeight ?? node.height ?? 0;
  if (!width || !height) return null;
  return {
    x: node.internals.positionAbsolute.x + width / 2,
    y: node.internals.positionAbsolute.y + height / 2,
  };
}

/**
 * Custom edge component that anchors both `straight` and `smoothstep` edges
 * to the exact center of source and target nodes via `useInternalNode`,
 * and supports unique horizontal bus lanes (`data.busY`).
 */
export function FamilyEdge({
  id,
  source,
  target,
  type,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition = Position.Bottom,
  targetPosition = Position.Top,
  style = {},
  markerEnd,
  data,
}: EdgeProps) {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  const sourceCenter = getNodeCenter(sourceNode);
  const targetCenter = getNodeCenter(targetNode);

  const sx = sourceCenter?.x ?? sourceX;
  const sy = sourceCenter?.y ?? sourceY;
  const tx = targetCenter?.x ?? targetX;
  const ty = targetCenter?.y ?? targetY;

  const customCenterY = (data as { busY?: number })?.busY;

  const [edgePath] =
    type === "straight"
      ? getStraightPath({
          sourceX: sx,
          sourceY: sy,
          targetX: tx,
          targetY: ty,
        })
      : getSmoothStepPath({
          sourceX: sx,
          sourceY: sy,
          sourcePosition,
          targetX: tx,
          targetY: ty,
          targetPosition,
          borderRadius: 8,
          centerY: customCenterY,
        });

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      style={style}
      markerEnd={markerEnd}
    />
  );
}
