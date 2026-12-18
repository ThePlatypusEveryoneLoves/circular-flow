import type { AnimationProps } from "@/models/animation";
import { type NodeUnderlying } from "@/models/nodes";
import { motion, useScroll, type MotionStyle } from "motion/react";
import { useValueInterpolator } from "./interpolator";

export class NodeStyleProperties {
  width: number = 160;
  height: number = 80;
  stroke_color: string = "#000000FF";
  stroke_width: number = 2;
  corner_radius: number = 5;
}

/// TODO: Handle spinning all elements in a circle
export function CreateNode({
  node,
  steps,
  style,
}: {
  node: NodeUnderlying;
  steps: AnimationProps[];
  style: NodeStyleProperties;
}) {
  const { scrollYProgress } = useScroll();

  const draw_progress = useValueInterpolator(
    scrollYProgress,
    steps,
    { draw: [0, 1] },
    1,
  );

  const element_style_attributes: MotionStyle = {};
  const wrapper_style_attributes: MotionStyle = {};

  element_style_attributes.opacity = useValueInterpolator(
    scrollYProgress,
    steps,
    {
      fadeIn: [0, 1],
      fadeOut: [1, 0],
    },
    1,
  );

  element_style_attributes.x = useValueInterpolator(
    scrollYProgress,
    steps,
    {
      slideLeft: [-20, 0],
      slideRight: [20, 0],
    },
    0,
  );

  element_style_attributes.y = useValueInterpolator(
    scrollYProgress,
    steps,
    {
      slideTop: [-20, 0],
      slideBottom: [20, 0],
    },
    0,
  );

  wrapper_style_attributes.scale = useValueInterpolator(
    scrollYProgress,
    steps,
    {
      scaleUp: [0, 1],
    },
    1,
  );

  return (
    <motion.g style={wrapper_style_attributes}>
      <motion.rect
        x={node.x - style.width / 2}
        y={node.y - style.height / 2}
        width={style.width}
        height={style.height}
        rx={style.corner_radius}
        strokeDashoffset={0.75}
        strokeWidth={style.stroke_width}
        stroke={style.stroke_color}
        style={element_style_attributes}
        pathLength={draw_progress}
        fill={"none"}
      />
      <motion.text
        x={node.x}
        y={node.y}
        width={"auto"}
        height={"auto"}
        stroke={"#000000FF"}
        textAnchor={"middle"}
        dominantBaseline={"middle"}
        style={element_style_attributes}
      >
        {node.name}
      </motion.text>
      <circle cx={node.x} cy={node.y} r={10} />
    </motion.g>
  );
}
