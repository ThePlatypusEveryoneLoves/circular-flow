import type { AnimationProps, AnimationType } from "@/models/animation";
import { MotionValue, useTransform } from "motion/react";

export function useValueInterpolator(
  value: MotionValue<number>,
  steps: AnimationProps[],
  values: { [type in AnimationType]?: [number, number] },
  default_val: number,
) {
  const filtered_steps = steps
    .filter((step) => values[step.type] != undefined)
    .toSorted(
      (step_a, step_b) => step_a.height_trigger - step_b.height_trigger,
    );

  const progress = useTransform(
    value,
    filtered_steps.length == 0
      ? [0, 1]
      : filtered_steps.flatMap((step) => [
          step.height_trigger,
          step.height_finish,
        ]),
    filtered_steps.length == 0
      ? [default_val, default_val]
      : filtered_steps.flatMap((step) => values[step.type]!),
  );

  return progress;
}
