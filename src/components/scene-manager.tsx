import type { AnimationProps, AnimationStep } from "@/models/animation";
import {
  FLOWS,
  NODES,
  type Flow,
  type GraphElement,
  type Node,
} from "@/models/nodes";
import { type ReactNode } from "react";
import { CreateEdge, CreateNode, NodeStyleProperties } from "./graph-element";

function separateElementSteps(steps: AnimationStep[]) {
  const element_steps: Map<
    GraphElement,
    { type: "node" | "edge"; steps: AnimationProps[] }
  > = steps.reduce((element_steps, step) => {
    const element: GraphElement =
      step.type == "AnimateNode" ? step.node : step.edge;

    const type = step.type == "AnimateNode" ? "node" : ("edge" as const);

    element_steps.set(element, {
      type,
      steps: [...(element_steps.get(element)?.steps ?? []), step.animation],
    });

    return element_steps;
  }, new Map<GraphElement, { type: "node" | "edge"; steps: AnimationProps[] }>());

  return element_steps;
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
        <CreateEdge flow={FLOWS[element as Flow]} steps={steps} key={idx} />,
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
