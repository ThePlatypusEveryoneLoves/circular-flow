import {
  add_points,
  divide_points,
  subtract_points,
  type ComputedFlowEndPosition,
  type Flow,
  type FlowUnderlying,
  type Point,
} from "@/models/nodes";
import type { ReactNode } from "react";

export function CatmullRomToBezierString(
  points: Point[],
  flow_endings: ComputedFlowEndPosition,
): string {
  const full = [flow_endings.start, ...points, flow_endings.end];

  const path_start = `M ${points[0]!.x} ${points[0]!.y}`;

  const spline_points = Array.from(
    { length: full.length - 3 },
    (_, i) => i + 1,
  ).map((i) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _b_0 = full[i]!;
    const b_1 = add_points(
      full[i]!,
      divide_points(subtract_points(full[i + 1]!, full[i - 1]!), 6),
    );
    const b_2 = add_points(
      full[i + 1]!,
      divide_points(subtract_points(full[i + 2]!, full[i]!), 6),
    );
    const b_3 = full[i + 2]!;

    return `C ${b_1.x} ${b_1.y} ${b_2.x} ${b_2.y} ${b_3.x} ${b_3.y}`;
  });

  return `${path_start} ${spline_points.join(" ")}`;
}

export function AutoPathToBezierString(
  flow: FlowUnderlying,
  flow_endings: ComputedFlowEndPosition,
): string {
  const start = flow_endings.start;
  const end = flow_endings.end;

  const delta_x = Math.abs(start.x - end.x) / 3;
  const delta_y = Math.abs(start.y - end.y) / 3;

  const midpoint_1: Point = { x: 0, y: 0 },
    midpoint_2: Point = { x: 0, y: 0 };
  if (flow.start.direction == "left" || flow.start.direction == "right") {
    midpoint_1.x =
      start.x + (flow.start.direction == "left" ? -delta_x : delta_x);
    midpoint_1.y = start.y;
  } else {
    midpoint_1.x = start.x;
    midpoint_1.y =
      start.y + (flow.start.direction == "bottom" ? delta_y : -delta_y);
  }

  if (flow.end.direction == "left" || flow.end.direction == "right") {
    midpoint_2.x = end.x + (flow.end.direction == "left" ? -delta_x : delta_x);
    midpoint_2.y = end.y;
  } else {
    midpoint_2.x = end.x;
    midpoint_2.y =
      end.y + (flow.end.direction == "bottom" ? delta_y : -delta_y);
  }

  return `M ${start.x} ${start.y} C ${[midpoint_1, midpoint_2, end].flatMap((point) => [point.x, point.y]).join(" ")}`;
}

// TODO: tiny rectangle visible where a flow meets a node. Likely the path's stroke
// (width 2, butt cap) running all the way to the endpoint and poking out past the
// arrowhead's narrow tip (refX = 10 puts the tip exactly at the path end).
export function CreateEdgeMarker(): ReactNode {
  return (
    <defs>
      {/* A marker to be used as an arrowhead */}
      <marker
        id="flow-arrow-end"
        viewBox="0 0 10 10"
        refX="10"
        refY="5"
        markerWidth="12"
        markerHeight="12"
        markerUnits="userSpaceOnUse"
        orient="auto-start-reverse"
      >
        <path d="M0 0L10 5L0 10z" fill="#000000" />
      </marker>
    </defs>
  );
}

export function CreateEdge({
  id,
  flow,
  flow_endings,
}: {
  id: Flow;
  flow: FlowUnderlying;
  flow_endings: ComputedFlowEndPosition;
}): ReactNode {
  let points: string;
  if (flow.curve.type == "manual") {
    points = CatmullRomToBezierString(flow.curve.path, flow_endings);
  } else {
    points = AutoPathToBezierString(flow, flow_endings);
  }

  return (
    <g className={`${id} graph-element`}>
      <path
        className={`${id}-path`}
        id={`${id}-path`}
        d={points}
        strokeWidth={2}
        fill={"none"}
        stroke={"black"}
        // markerEnd="url(#flow-arrow-end)"
      />
      <text
        className={`${id}-text`}
        stroke="#000000FF"
        dy={-4}
      >
        <textPath startOffset="50%" textAnchor="middle" href={`#${id}-path`}>
          {Array.from(flow.name).map((char, idx) => (
            <tspan key={idx}>{char}</tspan>
          ))}
        </textPath>
      </text>
    </g>
  );
}
