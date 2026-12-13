export type NodeType = "actor" | "market";

export type NodeUnderlying = {
  type: NodeType;
  name: string;
  x: number;
  y: number;
};

export const NODES = {
  households: {
    type: "actor",
    name: "Households",
    x: 1200,
    y: 400,
  },

  businesses: {
    type: "actor",
    name: "Businesses",
    x: 400,
    y: 400,
  },

  government: {
    type: "actor",
    name: "Government",
    x: 925,
    y: 400,
  },

  central_bank: {
    type: "actor",
    name: "Central Bank",
    x: 675,
    y: 275,
  },

  product_market: {
    type: "market",
    name: "Product Market",
    x: 800,
    y: 700,
  },

  resource_market: {
    type: "market",
    name: "Resource Market",
    x: 800,
    y: 100,
  },

  financial_market: {
    type: "market",
    name: "Financial Market",
    x: 675,
    y: 500,
  },

  currency_market: {
    type: "market",
    name: "Currency Market",
    x: 0,
    y: 0,
  },
} as const satisfies Record<string, NodeUnderlying>;

export type Node = keyof typeof NODES;

export type FlowCurve =
  { type: "auto" } | { type: "manual"; path: [number, number][] };

export type FlowEndingDirection = "top" | "bottom" | "left" | "right";

export type FlowUnderlying = {
  name: string;
  start: {
    node: Node;
    direction: FlowEndingDirection;
  };
  end: {
    node: Node;
    direction: FlowEndingDirection;
  };
  curve: FlowCurve;
};

export const FLOWS = {
  income: {
    name: "Income",
    start: {
      node: "resource_market",
      direction: "right",
    },
    end: {
      node: "households",
      direction: "top",
    },
    curve: { type: "manual", path: [] },
  },
} as const satisfies Record<string, FlowUnderlying>;

export type Flow = keyof typeof FLOWS;

export type GraphElement = Node | Flow;
