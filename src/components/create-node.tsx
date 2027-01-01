import { type Node, type NodeUnderlying } from "@/models/nodes";
import type { ReactNode } from "react";

export class NodeStyleProperties {
  width: number = 160;
  height: number = 80;
  stroke_color: string = "#000000FF";
  stroke_width: number = 2;
  corner_radius: number = 5;
}

export function CreateNode({
  id,
  node,
  style,
}: {
  id: Node;
  node: NodeUnderlying;
  style: NodeStyleProperties;
}) : ReactNode{
  return (
    <g className={`${id} graph-element`}>
      <rect
        className={`${id}-box`}
        x={node.midpoint.x - style.width / 2}
        y={node.midpoint.y - style.height / 2}
        width={style.width}
        height={style.height}
        rx={style.corner_radius}
        strokeDashoffset={0.75}
        strokeWidth={style.stroke_width}
        stroke={style.stroke_color}
        fill={"none"}
      />
      <text
        className={`${id}-text`}
        x={node.midpoint.x}
        y={node.midpoint.y}
        width="auto"
        height="auto"
        stroke="#000000FF"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {Array.from(node.name).map((char, idx) => (
          <tspan key={idx}>{char}</tspan>
        ))}
      </text>
    </g>
  );
}
