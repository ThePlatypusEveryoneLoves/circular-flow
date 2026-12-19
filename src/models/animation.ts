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

export type AnimationProps = {
  type: ElementAnimationType;
  height_trigger: number;
  height_finish: number;
};

export type AnimationStep =
  | {
      type: "AnimateNode";
      node: Node;
      animation: AnimationProps;
    }
  | {
      type: "AnimateEdge";
      edge: Flow;
      animation: AnimationProps;
    }
  | {
      type: "AnimateScene";
      animation: SceneAnimationType;
    };

/**
 * only allow for percentage offset from a given label
 */
export type AnimationStepLabelOffset = "+" | "-";
export type AnimationStepLabel = string;
