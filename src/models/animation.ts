import type { Flow, Node } from "./nodes";

export type ElementAnimationType =
  | "fadeIn"
  | "fadeOut"
  | "slideLeft"
  | "slideRight"
  | "slideTop"
  | "slideBottom"
  | "draw"
  | "scaleUp";

export type SceneAnimationType = "spin"; // Only one for now

export type AnimationProps<
  T extends ElementAnimationType | SceneAnimationType,
> = {
  type: T;
  duration?: number;
};

export type AnimationStep =
  | {
      type: "AnimateNode";
      node: Node;
      animation: AnimationProps<ElementAnimationType>;
    }
  | {
      type: "AnimateEdge";
      edge: Flow;
      animation: AnimationProps<ElementAnimationType>;
    }
  | {
      type: "AnimateScene";
      animation: AnimationProps<SceneAnimationType>;
    };

/**
 * only allow for percentage offset from a given label
 */
export type AnimationStepLabelOffset = "+" | "-";
export type AnimationStepLabel = string;
