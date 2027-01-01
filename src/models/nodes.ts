export type Point = {
  x: number;
  y: number;
};

export const add_points = (a: Point, b: Point): Point => ({
  x: a.x + b.x,
  y: a.y + b.y,
});

export const subtract_points = (a: Point, b: Point): Point => ({
  x: a.x - b.x,
  y: a.y - b.y,
});

export const divide_points = (a: Point, scalar: number): Point => ({
  x: a.x / scalar,
  y: a.y / scalar,
});

export type NodeType = "actor" | "market";

export type NodeUnderlying = {
  type: NodeType;
  name: string;
  midpoint: Point;
};

export const NODES = {
  households: {
    type: "actor",
    name: "Households",
    midpoint: {
      x: 1200,
      y: 400,
    },
  },

  businesses: {
    type: "actor",
    name: "Businesses",
    midpoint: {
      x: 400,
      y: 400,
    },
  },

  government: {
    type: "actor",
    name: "Government",
    midpoint: {
      x: 925,
      y: 400,
    },
  },

  central_bank: {
    type: "actor",
    name: "Central Bank",
    midpoint: {
      x: 675,
      y: 275,
    },
  },

  product_market: {
    type: "market",
    name: "Product Market",
    midpoint: {
      x: 800,
      y: 700,
    },
  },

  resource_market: {
    type: "market",
    name: "Resource Market",
    midpoint: {
      x: 800,
      y: 100,
    },
  },

  financial_market: {
    type: "market",
    name: "Financial Market",
    midpoint: {
      x: 675,
      y: 500,
    },
  },

  currency_market: {
    type: "market",
    name: "Currency Market",
    midpoint: {
      x: 0,
      y: 0,
    },
  },
} as const satisfies Record<string, NodeUnderlying>;

export type Node = keyof typeof NODES;

/**  `Auto` constructs a bezier curve using two end points. */
export type FlowCurve =
  { type: "auto" } | { type: "manual"; path: Point[] };

export type FlowEndDirection = "top" | "bottom" | "left" | "right";

export type FlowSide = "start" | "end";

export type FlowEndPlacement = {
  node: Node;
  direction: FlowEndDirection;
};

export type FlowUnderlying = {
  name: string;
  start: FlowEndPlacement;
  end: FlowEndPlacement;
  curve: FlowCurve;
};

export const FLOWS = {
  wages: {
    name: "Wages",
    start: {
      node: "resource_market",
      direction: "right",
    },
    end: {
      node: "households",
      direction: "top",
    },
    curve: { type: "auto" },
  },
  profit: {
    name: "Profit",
    start: {
      node: "resource_market",
      direction: "right",
    },
    end: {
      node: "households",
      direction: "top",
    },
    curve: { type: "auto" },
  },
} as const satisfies Record<string, FlowUnderlying>;

export type Flow = keyof typeof FLOWS;

export type PlacementKey = `${Node}:${FlowEndDirection}`;

export function toKey(p: FlowEndPlacement): PlacementKey {
  return `${p.node}:${p.direction}`;
}

export function fromKey(k: PlacementKey): FlowEndPlacement {
  const [node, direction] = k.split(":") as [Node, FlowEndDirection];
  return { node, direction };
}

export type ComputedFlowEndPosition = {
  start: Point;
  end: Point;
};

export type ElementType = "Node" | "Flow";
export type GraphElement = `Node:${Node}` | `Flow:${Flow}`;

export function toGraphElement(
  type: ElementType,
  element_name: Node | Flow,
): GraphElement {
  if (type == "Node") {
    return `Node:${element_name as Node}`;
  } else {
    return `Flow:${element_name as Flow}`;
  }
}

export function fromGraphElement(element_key: GraphElement): {
  type: ElementType;
  element_name: Node | Flow;
} {
  const [type, element_name] = element_key.split(":") as [
    ElementType,
    Node | Flow,
  ];
  return { type, element_name };
}
