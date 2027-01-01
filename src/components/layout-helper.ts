// TODO: Make this generalizable to more than just the circular flow lol
import {
  add_points,
  FLOWS,
  fromKey,
  NODES,
  toKey,
  type ComputedFlowEndPosition,
  type Flow,
  type FlowEndDirection,
  type FlowEndPlacement,
  type FlowSide,
  type FlowUnderlying,
  type Node,
  type PlacementKey,
  type Point,
} from "@/models/nodes";
import { type NodeStyleProperties } from "./create-node";
import { AutoPathToBezierString } from "./create-flow";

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
  node_midpoint: Point,
  style: NodeStyleProperties,
): Point[] {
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

    return Array.from({ length: num_flows }, (_, idx) => ({ x, y: y[idx]! }));
  } else {
    // flows should be laid out horizontally
    const y = direction == "top" ? top : top + style.height;

    const x = Array.from(
      { length: num_flows },
      // + 1 because of fence-post errors
      (_, idx) => left + (style.width / (num_flows + 1)) * (idx + 1), // Since idx starts at 0
    );

    return Array.from({ length: num_flows }, (_, idx) => ({ x: x[idx]!, y }));
  }
}

export function getOppositeEnding(
  flow: FlowUnderlying,
  end_dir: FlowEndPlacement,
): FlowEndPlacement {
  if (
    flow.start.node == end_dir.node &&
    flow.start.direction == end_dir.direction
  ) {
    return flow.end;
  } else {
    return flow.start;
  }
}

function getNodeSideMidpoint(
  node_midpoint: Point,
  direction: FlowEndDirection,
  node_style: NodeStyleProperties,
): Point {
  switch (direction) {
    case "top":
      return add_points(node_midpoint, { x: 0, y: -node_style.height / 2 });
    case "bottom":
      return add_points(node_midpoint, { x: 0, y: node_style.height / 2 });
    case "left":
      return add_points(node_midpoint, { x: -node_style.height / 2, y: 0 });
    case "right":
      return add_points(node_midpoint, { x: -node_style.height / 2, y: 0 });
  }
}
export function sortFlowsByOppositeNode<T extends { flow: Flow }>(
  flows: T[],
  common_end_dir: FlowEndPlacement,
  node_midpoints: Partial<Record<Node, { midpoint: Point }>>,
  node_style: NodeStyleProperties,
): T[] {
  // Calculations (assumming y-up, hence the minus on a.y):
  // right:  mod(arctan(-a.y, a.x) + 2π + π, 2π)
  // left:   2π - mod(arctan(-a.y, a.x) + 2π + 2π, 2π)
  // top:    mod(arctan(-a.y, a.x) + 2π + 3π/2, 2π)
  // bottom: 2π - mod(arctan(-a.y, a.x) + 2π + π/2, 2π)

  const common_node_pos = node_midpoints[common_end_dir.node]!.midpoint;

  return flows
    .map((flow) => {
      const flow_info = FLOWS[flow.flow];
      const opposite_ending = getOppositeEnding(flow_info, common_end_dir);

      const opposite_node_pos = node_midpoints[opposite_ending.node]!.midpoint;

      const opposite_node_side_midpoint = getNodeSideMidpoint(
        opposite_node_pos,
        opposite_ending.direction,
        node_style,
      );

      const x_delta = opposite_node_side_midpoint.x - common_node_pos.x;
      const y_delta = opposite_node_side_midpoint.y - common_node_pos.y;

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
      // Reverse order of flows from the same node edges if they both go in the same order
      // i.e. if looking from the center of the node to that edge, whether it goes left -> right or right -> left

      type NodeEdgeDirection = "right_to_left" | "left_to_right";

      const NodeEdgeDirectionTable: Record<
        FlowEndDirection,
        NodeEdgeDirection
      > = {
        top: "left_to_right",
        bottom: "right_to_left",
        left: "right_to_left",
        right: "left_to_right",
      };
      const edge_reversal =
        NodeEdgeDirectionTable[flow_info.start.direction] ==
        NodeEdgeDirectionTable[flow_info.end.direction];

      return [flow, angle, edge_reversal] as const;
    })
    .toSorted(([name1, a, reversal], [name2, b]) => {
      const angle_diff = a - b;
      if (a - b != 0) {
        return angle_diff;
      }

      // We have to only reverse in one direction (reversing both undoes the first one, so we essentially did nothing)
      // Therefore, we have to chose one, kinda abritrarily. Luckily, we can just lexiographically compare strings in JS, so we can use that
      const is_reversal_dir =
        common_end_dir.node >
        getOppositeEnding(FLOWS[name1.flow], common_end_dir).node;

      // Sort by name so that names are consistent and reversed correctly no matter how the flows are passed in
      let name_comparison = name1.flow.localeCompare(name2.flow);

      if (reversal && is_reversal_dir) {
        name_comparison *= -1;
      }

      return name_comparison;
    })
    .map(([flow]) => flow);
}

export function computeAllEdgeEndPositions(
  flows: Flow[],
  node_style: NodeStyleProperties,
  node_midpoints: Partial<Record<Node, { midpoint: Point }>>,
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

  const flow_ends: Map<Flow, { start: Point; end: Point }> = new Map();

  for (const [key, flows] of flow_end_buckets) {
    const parsed_key = fromKey(key);

    const sorted_flows = sortFlowsByOppositeNode(
      flows,
      parsed_key,
      node_midpoints,
      node_style,
    );

    const coordinates = computeNodeEdgeEndPositions(
      sorted_flows.length,
      parsed_key.direction,
      node_midpoints[parsed_key.node]!.midpoint,
      node_style,
    );

    coordinates.forEach((coordinate, idx) => {
      const flow = sorted_flows[idx]!;
      const flow_end = flow_ends.get(flow.flow) || {
        start: { x: 0, y: 0 },
        end: { x: 0, y: 0 },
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

/**
 * Rotates a point around the origin
 *
 *  https://en.wikipedia.org/wiki/2D_rotation#Formulation
 */
function rotatePointSVG(point: Point, origin: Point, theta: number): Point {
  // SVG coordinates where (0,0) is the top to cartesian coordinates where the center of the SVG is (0,0)
  const world_x = point.x - origin.x;

  // Y axis is flipped in SVG coordinates but the rotation still works
  const world_y = point.y - origin.y;

  const x_prime = world_x * Math.cos(theta) - world_y * Math.sin(theta);
  const y_prime = world_x * Math.sin(theta) + world_y * Math.cos(theta);

  // Back into svg coordinates
  return {
    x: x_prime + origin.x,
    y: y_prime + origin.y,
  };
}

export function computeRotatedNodes(
  origin: Point,
  theta: number,
): Partial<Record<Node, { midpoint: Point }>> {
  return Object.fromEntries(
    Object.entries(NODES).map(([target_element, { midpoint }]) => [
      target_element as Node,
      {
        midpoint: rotatePointSVG(midpoint, origin, theta),
      },
    ]),
  ) as Partial<Record<Node, { midpoint: Point }>>;
}

export function computeRotatedFlows(
  node_midpoints_prime: Partial<Record<Node, { midpoint: Point }>>,
  flows: Flow[],
  node_style: NodeStyleProperties,
): Partial<Record<Flow, string>> {
  const flow_endings = computeAllEdgeEndPositions(
    flows,
    node_style,
    node_midpoints_prime,
  );

  // TODO: handle manual points
  return Object.fromEntries(
    flows.map((flow) => {
      let points: string;
      // @ts-expect-error No flows are currently set to have a manually set curve
      if (FLOWS[flow].curve.type == "manual") {
        throw new Error("Cannot handle manual curves for now");
      } else {
        points = AutoPathToBezierString(FLOWS[flow], flow_endings.get(flow)!);
      }

      return [flow, points];
    }),
  ) as Partial<Record<Flow, string>>;
}
