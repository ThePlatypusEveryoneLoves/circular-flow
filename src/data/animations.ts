import type { AnimationStep } from "@/models/animation";

export const STEPS: Record<string, AnimationStep[]> = {
  start: [
    {
      type: "AnimateNode",
      node: "households",
      animation: {
        type: "scaleUp",
        duration: 0.2,
      },
    },
    {
      type: "AnimateNode",
      node: "businesses",
      animation: {
        type: "fadeIn",
      },
    },
    {
      type: "AnimateNode",
      node: "product_market",
      animation: {
        type: "slideBottom",
      },
    },
    {
      type: "AnimateNode",
      node: "product_market",
      animation: {
        type: "fadeIn",
      },
    },
    {
      type: "AnimateNode",
      node: "resource_market",
      animation: {
        type: "draw",
      },
    },
    {
      type: "AnimateNode",
      node: "government",
      animation: {
        type: "scaleUp",
      },
    },
    {
      type: "AnimateNode",
      node: "central_bank",
      animation: {
        type: "scaleUp",
      },
    },
    {
      type: "AnimateNode",
      node: "financial_market",
      animation: {
        type: "scaleUp",
      },
    },
  ],
  next: [
    {
      type: "AnimateEdge",
      edge: "profit",
      animation: {
        type: "draw",
      },
    },
    {
      type: "AnimateEdge",
      edge: "wages",
      animation: {
        type: "draw",
      },
    },
  ],

  end: [
    {
      type: "AnimateScene",
      animation: {
        type: "spin"
      },
    },
  ],
};
