import type { AnimationProps, AnimationStep } from "@/models/animation";
import {
  FLOWS,
  fromKey,
  NODES,
  toKey,
  type ComputedFlowEndPosition,
  type Flow,
  type FlowEndDirection,
  type FlowSide,
  type GraphElement,
  type Node,
  type NodeUnderlying,
  type PlacementKey,
} from "@/models/nodes";
import { type ReactNode } from "react";
import { CreateNode, NodeStyleProperties } from "./create-node";
import { CreateEdge } from "./create-flow";

// Separate the animation steps by the `GraphElement` that they act upon
function separateElementSteps(
  steps: AnimationStep[],
): Map<GraphElement, { type: "node" | "edge"; steps: AnimationProps[] }> {
  const element_steps = steps.reduce((element_steps, step) => {
    const element: GraphElement =
      step.type == "AnimateNode" ? step.node : step.edge;

    const type = step.type == "AnimateNode" ? "node" : "edge";

    element_steps.set(element, {
      type,
      steps: [...(element_steps.get(element)?.steps ?? []), step.animation],
    });

    return element_steps;
  }, new Map<GraphElement, { type: "node" | "edge"; steps: AnimationProps[] }>());

  return element_steps;
}

/**
 * Compute the coordinates to evenly separate `num_flows` alongside one side of a `Node`
 */
function computeNodeEdgeEndPositions(
  num_flows: number,
  direction: FlowEndDirection,
  node_underlying: NodeUnderlying,
  style: NodeStyleProperties,
): [number, number][] {
  // `node_underlying` stores the midpoint x and y which means we subtract by half of each direction to get the top left corner

  const left = node_underlying.x - style.width / 2;
  const top = node_underlying.y - style.height / 2;

  if (direction == "left" || direction == "right") {
    // flows should be laid out vertically
    const x = direction == "left" ? left : left + style.width;

    const y = Array.from(
      { length: num_flows },
      // + 1 because of fence-post errors
      (_, idx) => top + (style.height / (num_flows + 1)) * (idx + 1), // Since idx starts at 0
    );

    return Array.from({ length: num_flows }, (_, idx) => [x, y[idx]!] as const);
  } else {
    // flows should be laid out horizontally
    const y = direction == "top" ? top : top + style.height;

    const x = Array.from(
      { length: num_flows },
      // + 1 because of fence-post errors
      (_, idx) => left + (style.width / (num_flows + 1)) * (idx + 1), // Since idx starts at 0
    );

    return Array.from({ length: num_flows }, (_, idx) => [x[idx]!, y] as const);
  }
}

function computeAllEdgeEndPositions(
  edges: Flow[],
  node_style: NodeStyleProperties,
): Map<Flow, ComputedFlowEndPosition> {
  const deduped_edges = Array.from(new Set(edges));
  const edge_ends = deduped_edges.flatMap(
    (flow): { flow: Flow; side: FlowSide }[] => [
      { flow, side: "start" },
      { flow, side: "end" },
    ],
  );

  const edge_placements: Map<PlacementKey, { flow: Flow; side: FlowSide }[]> =
    Map.groupBy(edge_ends, (edge) => toKey(FLOWS[edge.flow][edge.side]));

  const edge_end_coordinates: Map<
    Flow,
    { start: [number, number]; end: [number, number] }
  > = new Map();

  for (const [key, flows] of edge_placements) {
    const parsed_key = fromKey(key);
    const coordinates = computeNodeEdgeEndPositions(
      flows.length,
      parsed_key.direction,
      NODES[parsed_key.node],
      node_style,
    );

    /// TODO: the order in which flow objects are assigned to a coordinate should be computed using the inverse tangent of an angle to go from the lowest to highest value
    coordinates.forEach((coordinate, idx) => {
      const flow_obj = flows[idx]!;
      const edge_ends = edge_end_coordinates.get(flow_obj.flow) || {
        start: [0, 0],
        end: [0, 0],
      };

      if (flow_obj.side == "start") {
        edge_ends.start = coordinate;
      } else {
        edge_ends.end = coordinate;
      }

      edge_end_coordinates.set(flow_obj.flow, edge_ends);
    });
  }

  return edge_end_coordinates;
}

export function SceneGraph({
  steps,
  node_style,
}: {
  steps: AnimationStep[];
  node_style: NodeStyleProperties;
}) {
  const element_steps = separateElementSteps(steps);

  const elements: Map<GraphElement, ReactNode> = new Map();

  const flow_endings = computeAllEdgeEndPositions(
    steps.filter((step) => step.type == "AnimateEdge").map((step) => step.edge),
    node_style,
  );

  let idx = 0;
  for (const [element, { type, steps }] of element_steps.entries()) {
    if (type == "node") {
      elements.set(
        element,
        <CreateNode
          node={NODES[element as Node]}
          steps={steps}
          key={idx}
          style={node_style}
        />,
      );
    } else {
      elements.set(
        element,
        <CreateEdge
          flow={FLOWS[element as Flow]}
          steps={steps}
          flow_endings={flow_endings.get(element as Flow)!}
          key={idx}
        />,
      );
    }

    idx++;
  }

  return (
    <div>
      <div className="w-screen h-screen sticky top-0">
        <svg className="w-screen h-screen" viewBox="0 0 1600 900">
          {[...elements.entries().map(([, node]) => node)]}
        </svg>
      </div>
      <div className="h-[50vh]"></div>
    </div>
  );
}
