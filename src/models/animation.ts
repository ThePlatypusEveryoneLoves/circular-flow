import type { Flow, Node } from "./nodes";

export type AnimationType =
  | "fadeIn"
  | "fadeOut"
  | "slideLeft"
  | "slideRight"
  | "slideTop"
  | "slideBottom"
  | "spin"
  | "scaleUp"
  | "draw";

export type AnimationProps = {
  type: AnimationType;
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
    };
