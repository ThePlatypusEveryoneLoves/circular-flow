import type { AnimationProps } from "@/models/animation";
import { type FlowUnderlying, type NodeUnderlying } from "@/models/nodes";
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

export function CatmullRomToBezier(points: [number, number][]): string {
  const add_points = (
    a: [number, number],
    b: [number, number],
  ): [number, number] => [a[0] + b[0], a[1] + b[1]];

  const subtract_points = (
    a: [number, number],
    b: [number, number],
  ): [number, number] => [a[0] - b[0], a[1] - b[1]];

  const divide_points = (
    a: [number, number],
    scalar: number,
  ): [number, number] => [a[0] / scalar, a[1] / scalar];

  const phantom_start = points.at(0);
  const phantom_end = points.at(-1);

  const full = [phantom_start, ...points, phantom_end];

  const path_start = `M ${points[0]![0]} ${points[0]![1]}`;

  const spline_points = Array.from(
    { length: full.length - 3 },
    (_, i) => i + 1,
  ).map((i) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _b_0 = full[i]!;
    const b_1 = add_points(
      full[i]!,
      divide_points(subtract_points(full[i + 1]!, full[i - 1]!), 6),
    );
    const b_2 = add_points(
      full[i + 1]!,
      divide_points(subtract_points(full[i + 2]!, full[i]!), 6),
    );
    const b_3 = full[i + 2]!;

    return `C ${b_1.join(",")} ${b_2.join(",")} ${b_3.join(",")}`;
  });

  return `${path_start} ${spline_points.join(" ")}`;
}

// TODO
export function CreateEdge({
  flow,
  steps,
}: {
  flow: FlowUnderlying;
  steps: AnimationProps[];
}) {
  const points = CatmullRomToBezier(
    flow.curve.type == "manual" ? flow.curve.path : [],
  );

  const { scrollYProgress } = useScroll();

  const element_style_attributes: MotionStyle = {};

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

  element_style_attributes.scale = useValueInterpolator(
    scrollYProgress,
    steps,
    {
      scaleUp: [0, 1],
    },
    1,
  );

  element_style_attributes.pathLength = useValueInterpolator(
    scrollYProgress,
    steps,
    { draw: [0, 1] },
    1,
  );

  return <motion.path d={points} style={element_style_attributes} />;
}
