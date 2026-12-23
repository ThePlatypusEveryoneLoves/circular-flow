import type {
  ComputedFlowEndPosition,
  Flow,
  FlowUnderlying,
} from "@/models/nodes";

export function CatmullRomToBezierString(
  points: [number, number][],
  flow_endings: ComputedFlowEndPosition,
): string {
  const add_points = (
    a: [number, number],
    b: [number, number],
  ): [number, number] => [a[0] + b[0], a[1] + b[1]];

  const subtract_points = (
    a: [number, number],
    b: [number, number],
  ): [number, number] => [a[0] - b[0], a[1] - b[1]];

  const divide_points = (
    a: [number, number],
    scalar: number,
  ): [number, number] => [a[0] / scalar, a[1] / scalar];

  const full = [flow_endings.start, ...points, flow_endings.end];

  const path_start = `M ${points[0]![0]} ${points[0]![1]}`;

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

    return `C ${b_1.join(",")} ${b_2.join(",")} ${b_3.join(",")}`;
  });

  return `${path_start} ${spline_points.join(" ")}`;
}

function getPoints(
  flow: FlowUnderlying,
  flow_endings: ComputedFlowEndPosition,
): [number, number][] {
  const start = flow_endings.start;
  const end = flow_endings.end;

  const delta_x = Math.abs(start[0] - end[0]) / 3;
  const delta_y = Math.abs(start[1] - end[1]) / 3;

  const midpoint_1: [number, number] = [0, 0],
    midpoint_2: [number, number] = [0, 0];
  if (flow.start.direction == "left" || flow.start.direction == "right") {
    midpoint_1[0] =
      start[0] + (flow.start.direction == "left" ? -delta_x : delta_x);
    midpoint_1[1] = start[1];
  } else {
    midpoint_1[0] = start[0];
    midpoint_1[1] =
      start[1] + (flow.start.direction == "bottom" ? delta_y : -delta_y);
  }

  if (flow.end.direction == "left" || flow.end.direction == "right") {
    midpoint_2[0] =
      end[0] + (flow.end.direction == "left" ? -delta_x : delta_x);
    midpoint_2[1] = end[1];
  } else {
    midpoint_2[0] = end[0];
    midpoint_2[1] =
      end[1] + (flow.end.direction == "bottom" ? delta_y : -delta_y);
  }

  return [midpoint_1, midpoint_2];
}

export function AutoPathToBezierString(
  flow: FlowUnderlying,
  flow_endings: ComputedFlowEndPosition,
): string {
  const start = flow_endings.start;
  const end = flow_endings.end;

  const delta_x = Math.abs(start[0] - end[0]) / 3;
  const delta_y = Math.abs(start[1] - end[1]) / 3;

  const midpoint_1: [number, number] = [0, 0],
    midpoint_2: [number, number] = [0, 0];
  if (flow.start.direction == "left" || flow.start.direction == "right") {
    midpoint_1[0] =
      start[0] + (flow.start.direction == "left" ? -delta_x : delta_x);
    midpoint_1[1] = start[1];
  } else {
    midpoint_1[0] = start[0];
    midpoint_1[1] =
      start[1] + (flow.start.direction == "bottom" ? delta_y : -delta_y);
  }

  if (flow.end.direction == "left" || flow.end.direction == "right") {
    midpoint_2[0] =
      end[0] + (flow.end.direction == "left" ? -delta_x : delta_x);
    midpoint_2[1] = end[1];
  } else {
    midpoint_2[0] = end[0];
    midpoint_2[1] =
      end[1] + (flow.end.direction == "bottom" ? delta_y : -delta_y);
  }

  return `M ${start.join(" ")} C ${[midpoint_1, midpoint_2, end].join(" ")}`;
}

export function CreateEdgeMarker() {
  return (
    <defs>
      {/* A marker to be used as an arrowhead */}
      <marker
        id="edge-end-marker"
        viewBox="0 0 10 10"
        refX="5"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" />
      </marker>
    </defs>
  );
}
// TODO
export function CreateEdge({
  id,
  flow,
  flow_endings,
}: {
  id: Flow;
  flow: FlowUnderlying;
  flow_endings: ComputedFlowEndPosition;
}) {
  let points: string;
  if (flow.curve.type == "manual") {
    points = CatmullRomToBezierString(flow.curve.path, flow_endings);
  } else {
    points = AutoPathToBezierString(flow, flow_endings);
  }

  return (
    <g className="graph-element">
      {/* temporary points for tracking*/}
      {getPoints(flow, flow_endings).map((point, idx) => (
        <circle cx={point[0]} cy={point[1]} r={2} key={idx} />
      ))}
      {/*<marker>*/}
      <path
        className={id}
        d={points}
        strokeWidth={2}
        fill={"none"}
        stroke={"black"}
        markerEnd="edge-end-marker"
      />
      {/*</marker>*/}
    </g>
  );
}
