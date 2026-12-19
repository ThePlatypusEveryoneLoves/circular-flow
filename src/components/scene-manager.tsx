// TODO: Make this generalizable to more than just the circular flow lol
import type {
  AnimationStep,
  AnimationStepLabel,
  ElementAnimationType,
} from "@/models/animation";
import {
  FLOWS,
  fromGraphElement,
  fromKey,
  NODES,
  toGraphElement,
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
import { CreateEdge, CreateEdgeMarker } from "./create-flow";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

const tempAssert = (cond: boolean) => {
  if (cond) throw new Error(String(cond));
};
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
  stepTimeline,
  node_style,
}: {
  stepTimeline: Record<AnimationStepLabel, AnimationStep[]>;
  node_style: NodeStyleProperties;
}) {
  const steps = Object.values(stepTimeline).flat();
  const flow_endings = computeAllEdgeEndPositions(
    steps.filter((step) => step.type == "AnimateEdge").map((step) => step.edge),
    node_style,
  );

  useGSAP(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const timeline = createTimeline(stepTimeline);
  });

  const element_set = [
    ...new Set(
      steps
        .filter(
          (step) => step.type == "AnimateNode" || step.type == "AnimateEdge",
        )
        .map((step) => {
          const element_underlying =
            step.type == "AnimateNode" ? step.node : step.edge;

          const type = step.type == "AnimateNode" ? "Node" : "Flow";

          return toGraphElement(type, element_underlying);
        }),
    ),
  ];

  const elements: Map<GraphElement, ReactNode> = new Map();

  element_set.forEach((element, idx) => {
    const { type, element_name } = fromGraphElement(element);
    let node: ReactNode;
    if (type == "Node") {
      node = (
        <CreateNode
          id={element_name as Node}
          node={NODES[element_name as Node]}
          key={idx}
          style={node_style}
        />
      );
    } else {
      node = (
        <CreateEdge
          id={element_name as Flow}
          flow={FLOWS[element_name as Flow]}
          flow_endings={flow_endings.get(element_name as Flow)!}
          key={idx}
        />
      );
    }
    elements.set(element, node);
  });

  return (
    <div className="w-full h-full">
      <svg className="w-full h-full" viewBox="0 0 1600 900">
        <CreateEdgeMarker /> { /* TODO: Actually get markers to work */}
        {[...elements.entries().map(([, node]) => node)]}
      </svg>
    </div>
  );
}

export function createTimeline(
  steps: Record<AnimationStepLabel, AnimationStep[]>,
): gsap.core.Timeline {
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: ".scene",
      pin: true, // pin the trigger element while active
      start: "top top", // when the top of the trigger hits the top of the viewport
      end: "+=3000",
      scrub: 1, // smooth scrubbing, takes 1 second to "catch up" to the scrollbar
      pinSpacing: true,
      markers: true,
    },
  });

  for (const [untranslated_pos, sub_steps] of Object.entries(steps)) {
    // Create label if it doesn't already exist
    if (!isOffset(untranslated_pos)) {
      timeline.addLabel(untranslated_pos);
    }

    for (const step of sub_steps) {
      addStep(timeline, untranslated_pos, step);
    }
  }
  timeline.addLabel("__ANIMATION_END");

  return timeline;
}

export function addStep(
  timeline: gsap.core.Timeline,
  untranslated_pos: string,
  step: AnimationStep,
): gsap.core.Timeline {
  const positionParameter = isOffset(untranslated_pos)
    ? createOffsetGSAPParameter(timeline, untranslated_pos)
    : untranslated_pos;

  type TweenFunc = "to" | "from";
  const STEP_VARS: Record<ElementAnimationType, [TweenFunc, gsap.TweenVars]> = {
    slideTop: ["from", { y: -100 }],
    slideBottom: ["from", { y: 100 }],
    slideLeft: ["from", { x: -100 }],
    slideRight: ["from", { x: 100 }],
    fadeIn: ["from", { opacity: 0 }],
    scaleUp: ["from", { scale: 0 }],
    draw: ["from", { drawSVG: 0 }],
    fadeOut: ["to", { opacity: 0 }],
  } as const;

  if (!(
    step.type == "AnimateNode" || step.type == "AnimateEdge"
  )) // Temporary for now
  {
    throw new Error("scene animation not supported for now");
  }
  const target_element = step.type == "AnimateNode" ? step.node : step.edge;
  let target_class = `.${target_element}`;
  const [tween_func, vars] = STEP_VARS[step.animation.type];

  // (Weird) edge case to deal with — GSAP can't animate drawing text, so the target class should only be the box itself
  // Text must be animated separately
  if (step.type == "AnimateNode" && step.animation.type == "draw") {
    target_class = `.${target_element}-box`;
  }

  timeline[tween_func](target_class, vars, positionParameter);

  return timeline;
}

function isOffset(position: string) {
  return position.includes("+") || position.includes("-");
}

/** Precondition: position is an offset */
function createOffsetGSAPParameter(
  timeline: gsap.core.Timeline,
  untranslated_pos: string,
) {
  tempAssert(isOffset(untranslated_pos));
  let label: string;
  let strOffset: string;
  let offset: number;

  // Check which direction the offset travels
  if (untranslated_pos.includes("+")) {
    // Positive offset from a label
    [label, strOffset] = untranslated_pos.split("+", 2) as [string, string];
    offset = Number(strOffset);
  } else {
    // Negative offset from a label
    [label, strOffset] = untranslated_pos.split("-", 2) as [string, string];
    offset = -Number(strOffset);
  }

  const sorted_labels = Object.entries(timeline.labels).sort(
    ([, total_duration_1], [, total_duration_2]) =>
      total_duration_1 - total_duration_2,
  );

  const label_idx = sorted_labels.findIndex(
    ([label_name]) => label_name == label,
  );

  // Calculate the duration of the label by doing the (total duration of the next label) - (total duration of this label)
  // If the next label doesn't exist (i.e. this label is the last one), find the totalDuration of the timeline since it still represents the total length
  const duration =
    (sorted_labels[label_idx + 1]?.[1] || timeline.totalDuration()) -
    sorted_labels[label_idx]![1];

  const positionParameter = sorted_labels[label_idx]![1] + duration * offset;
  return positionParameter.toString();
}
