// TODO: Make this generalizable to more than just the circular flow lol
import type { AnimationStep, AnimationStepLabel } from "@/models/animation";
import {
  FLOWS,
  fromGraphElement,
  NODES,
  toGraphElement,
  type Flow,
  type GraphElement,
  type Node,
} from "@/models/nodes";
import { useRef, type ReactNode } from "react";
import { CreateNode, NodeStyleProperties } from "./create-node";
import { CreateEdge, CreateEdgeMarker } from "./create-flow";
import { useGSAP } from "@gsap/react";
import { computeAllEdgeEndPositions } from "./layout-helper";
import { createTimeline } from "./timeline-helper";

export const VIEWPORT_WIDTH = 1600;
export const VIEWPORT_HEIGHT = 900;

export function SceneGraph({
  stepTimeline,
  node_style,
}: {
  stepTimeline: Record<AnimationStepLabel, AnimationStep[]>;
  node_style: NodeStyleProperties;
}) {
  const steps = Object.values(stepTimeline).flat();

  const scene_ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const scene_element = scene_ref.current;
      if (scene_element == null) {
        throw new Error(
          "Scene hasn't been constructed yet. This should never occur!",
        );
      }
      createTimeline(
        stepTimeline,
        scene_element,
        [
          ...new Set(
            steps
              .filter((step) => step.type == "AnimateEdge")
              .map((step) => step.edge),
          ),
        ],
        node_style,
      );
    },
    { scope: scene_ref },
  );

  const flow_endings = computeAllEdgeEndPositions(
    steps.filter((step) => step.type == "AnimateEdge").map((step) => step.edge),
    node_style,
    NODES,
  );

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
    <div
      ref={scene_ref}
      className="h-screen items-center justify-center flex flex-col"
    >
      <div className="w-full h-full">
        <svg
          className="w-full h-full"
          viewBox={`0 0 ${VIEWPORT_WIDTH} ${VIEWPORT_HEIGHT}`}
        >
          <CreateEdgeMarker /> {/* TODO: Actually get markers to work */}
          {[...elements.entries().map(([, node]) => node)]}
        </svg>
      </div>
    </div>
  );
}
