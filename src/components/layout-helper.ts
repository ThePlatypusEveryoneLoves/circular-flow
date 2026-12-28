// TODO: Make this generalizable to more than just the circular flow lol
import {
  FLOWS,
  fromKey,
  toKey,
  type ComputedFlowEndPosition,
  type Flow,
  type FlowEndDirection,
  type FlowEndPlacement,
  type FlowSide,
  type FlowUnderlying,
  type Node,
  type PlacementKey,
} from "@/models/nodes";
import type { NodeStyleProperties } from "./create-node";

const END_OFFSET: Record<FlowEndDirection, number> = {
  right: Math.PI,
  left: 2 * Math.PI,
  top: (3 * Math.PI) / 2,
  bottom: Math.PI / 2,
};

/**
 * Compute the coordinates to evenly separate `num_flows` alongside one side of a `Node`
 */
export function computeNodeEdgeEndPositions(
  num_flows: number,
  direction: FlowEndDirection,
  node_midpoint: { x: number; y: number },
  style: NodeStyleProperties,
): [number, number][] {
  // `node_midpoint` stores the midpoint x and y which means we subtract by half of each direction to get the top left corner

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

export function getOppositeEnding(
  flow: FlowUnderlying,
  end_dir: FlowEndPlacement,
) {
  if (
    flow.start.node == end_dir.node &&
    flow.start.direction == end_dir.direction
  ) {
    return flow.end;
  } else {
    return flow.start;
  }
}

export function sortFlowsByOppositeNode<T extends { flow: Flow }>(
  flows: T[],
  common_end_dir: FlowEndPlacement,
  node_midpoints: Record<Node, { x: number; y: number }>,
) {
  // Calculations (assumming y-up, hence the minus on a.y):
  // right:  mod(arctan(-a.y, a.x) + 2π + π, 2π)
  // left:   2π - mod(arctan(-a.y, a.x) + 2π + 2π, 2π)
  // top:    mod(arctan(-a.y, a.x) + 2π + 3π/2, 2π)
  // bottom: 2π - mod(arctan(-a.y, a.x) + 2π + π/2, 2π)

  const common_end_node = node_midpoints[common_end_dir.node];

  return flows
    .map((flow) => {
      const opposite_ending = getOppositeEnding(
        FLOWS[flow.flow],
        common_end_dir,
      );

      const opposite_end_node = node_midpoints[opposite_ending.node];

      const x_delta = opposite_end_node.x - common_end_node.x;
      const y_delta = opposite_end_node.y - common_end_node.y;

      let angle =
        (Math.atan2(y_delta, x_delta) +
          END_OFFSET[common_end_dir.direction] +
          2 * Math.PI) %
        (2 * Math.PI);

      // This reverses the direction of angles so that they appear the right way
      if (
        common_end_dir.direction == "left" ||
        common_end_dir.direction == "bottom"
      ) {
        angle = 2 * Math.PI - angle;
      }

      return [flow, angle] as const;
    })
    .toSorted(([, a], [, b]) => a - b)
    .flatMap(([flow]) => flow);
}

export function computeAllEdgeEndPositions(
  flows: Flow[],
  node_style: NodeStyleProperties,
  node_midpoints: Record<Node, { x: number; y: number }>,
): Map<Flow, ComputedFlowEndPosition> {
  const deduped_flows = Array.from(new Set(flows));

  const flow_end_sides = deduped_flows.flatMap(
    (flow): { flow: Flow; side: FlowSide }[] => [
      { flow, side: "start" },
      { flow, side: "end" },
    ],
  );

  const flow_end_buckets: Map<PlacementKey, { flow: Flow; side: FlowSide }[]> =
    Map.groupBy(flow_end_sides, (flow) => toKey(FLOWS[flow.flow][flow.side]));

  const flow_ends: Map<
    Flow,
    { start: [number, number]; end: [number, number] }
  > = new Map();

  for (const [key, flows] of flow_end_buckets) {
    const parsed_key = fromKey(key);

    const sorted_flows = sortFlowsByOppositeNode(
      flows,
      parsed_key,
      node_midpoints,
    );

    const coordinates = computeNodeEdgeEndPositions(
      sorted_flows.length,
      parsed_key.direction,
      node_midpoints[parsed_key.node],
      node_style,
    );

    coordinates.forEach((coordinate, idx) => {
      const flow = sorted_flows[idx]!;
      const flow_end = flow_ends.get(flow.flow) || {
        start: [0, 0],
        end: [0, 0],
      };

      if (flow.side == "start") {
        flow_end.start = coordinate;
      } else {
        flow_end.end = coordinate;
      }

      flow_ends.set(flow.flow, flow_end);
    });
  }

  return flow_ends;
}
