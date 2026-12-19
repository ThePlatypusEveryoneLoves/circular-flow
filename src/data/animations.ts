import type { AnimationStep } from "@/models/animation";

export const STEPS: Record<string, AnimationStep[]> = {
  start: [
    {
      type: "AnimateNode",
      node: "households",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateNode",
      node: "businesses",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateNode",
      node: "product_market",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateNode",
      node: "resource_market",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateNode",
      node: "government",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateNode",
      node: "central_bank",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateNode",
      node: "financial_market",
      animation: {
        type: "scaleUp",
        height_trigger: 0,
        height_finish: 0,
      },
    },
  ],
  next: [
    {
      type: "AnimateEdge",
      edge: "profit",
      animation: {
        type: "draw",
        height_trigger: 0,
        height_finish: 0,
      },
    },
    {
      type: "AnimateEdge",
      edge: "wages",
      animation: {
        type: "draw",
        height_trigger: 0,
        height_finish: 0,
      },
    },
  ],
};
