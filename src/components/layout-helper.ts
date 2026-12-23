// TODO: Make this generalizable to more than just the circular flow lol
import {
  FLOWS,
  fromKey,
  toKey,
  type ComputedFlowEndPosition,
  type Flow,
  type FlowEndDirection,
  type FlowSide,
  type Node,
  type PlacementKey,
} from "@/models/nodes";
import type { NodeStyleProperties } from "./create-node";

/**
 * Compute the coordinates to evenly separate `num_flows` alongside one side of a `Node`
 */
export function computeNodeEdgeEndPositions(
  num_flows: number,
  direction: FlowEndDirection,
  node_midpoint: { x: number; y: number },
  style: NodeStyleProperties,
): [number, number][] {
  // `node_underlying` stores the midpoint x and y which means we subtract by half of each direction to get the top left corner

  const left = node_midpoint.x - style.width / 2;
  const top = node_midpoint.y - style.height / 2;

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
export function computeAllEdgeEndPositions(
  edges: Flow[],
  node_style: NodeStyleProperties,
  node_midpoints: Record<Node, { x: number; y: number }>,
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
      node_midpoints[parsed_key.node],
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
