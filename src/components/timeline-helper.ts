// TODO: Make this generalizable to more than just the circular flow lol
import type {
  AnimationStep,
  AnimationStepLabel,
  ElementAnimationType,
} from "@/models/animation";
import { gsap } from "gsap";

const DEFAULT_DURATION = 1;

type TweenFunc = "to" | "from";
const STEP_VARS: Record<ElementAnimationType, [TweenFunc, gsap.TweenVars]> = {
  slideTop: ["from", { y: -100 }],
  slideBottom: ["from", { y: 100 }],
  slideLeft: ["from", { x: -100 }],
  slideRight: ["from", { x: 100 }],
  fadeIn: ["from", { opacity: 0 }],
  scaleUp: ["from", { scale: 0, transformOrigin: "center" }],
  draw: ["from", { drawSVG: 0 }],
  fadeOut: ["to", { opacity: 0 }],
};

export function createTimeline(
  steps: Record<AnimationStepLabel, AnimationStep[]>,
  scene_element: HTMLDivElement,
): gsap.core.Timeline {
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: scene_element,
      pin: true, // pin the trigger element while active
      start: "top top", // when the top of the trigger hits the top of the viewport
      end: "+=3000",
      scrub: 1, // smooth scrubbing, takes 1 second to "catch up" to the scrollbar
      pinSpacing: true,
      markers: true,

      snap: {
        snapTo: "labelsDirectional", // snap to the closest label in the timeline in the direction the user last scrolled in
        duration: { min: 0.2, max: 3 }, // determined by velocity
        delay: 0.4, // wait 0.2 seconds from the last scroll before snapping
        ease: "power1.inOut",
      },
    },
  });

  // TODO: Add spacing between labels
  for (const [untranslated_pos, sub_steps] of Object.entries(steps)) {
    // Create label if it doesn't already exist
    if (!isOffset(untranslated_pos)) {
      timeline.addLabel(untranslated_pos);
    }

    for (const step of sub_steps) {
      addStep(timeline, untranslated_pos, step);
    }
  }
  timeline.addLabel("__ANIMATION_END");

  return timeline;
}

function addStep(
  timeline: gsap.core.Timeline,
  untranslated_pos: string,
  step: AnimationStep,
): gsap.core.Timeline {
  const positionParameter = isOffset(untranslated_pos)
    ? createOffsetGSAPParameter(timeline, untranslated_pos)
    : untranslated_pos;

  if (!(step.type == "AnimateNode" || step.type == "AnimateEdge")) {
    throw new Error("scene animation not supported for now");
  }

  const target_element = step.type == "AnimateNode" ? step.node : step.edge;
  let target_class = `.${target_element}`;

  const [tween_func, vars] = STEP_VARS[step.animation.type];

  // (Weird) edge case to deal with — GSAP can't animate drawing text, so the target class for the actual draw animation must be changed
  // Text must be animated separately so we also do that here
  if (step.type == "AnimateNode" && step.animation.type == "draw") {
    timeline.from(
      `.${target_element}-text tspan`,
      {
        opacity: 0,
        duration: step.animation.duration ?? DEFAULT_DURATION,
        stagger: {
          amount: 0.5,
        },
      },
      positionParameter,
    );

    target_class = `.${target_element}-box`;
  }

  timeline[tween_func](
    target_class,
    {
      ...vars,
      duration: step.animation.duration ?? DEFAULT_DURATION,
    },
    positionParameter,
  );

  return timeline;
}

function isOffset(position: string) {
  return position.includes("@");
}

/** Precondition: position is an offset */
function createOffsetGSAPParameter(
  timeline: gsap.core.Timeline,
  untranslated_pos: string,
) {
  if (!isOffset(untranslated_pos)) {
    throw new Error(
      `createOffsetGSAPParameter did not receive an offset position ${untranslated_pos}`,
    );
  }

  const [label, strOffset] = untranslated_pos.split("@", 2) as [string, string];
  const offset = Number(strOffset);
  if (offset == 0) {
    console.warn(
      `Received "${untranslated_pos}" with undefined offset. Defaulting to 0`,
    );
  }

  if (isNaN(offset)) {
    throw new TypeError(`Offset position is NaN: ${strOffset}`);
  }

  const sorted_labels = Object.entries(timeline.labels).sort(
    ([, total_duration_1], [, total_duration_2]) =>
      total_duration_1 - total_duration_2,
  );

  const label_idx = sorted_labels.findIndex(
    ([label_name]) => label_name == label,
  );

  if (label_idx == -1) {
    throw new RangeError(`Label is unrecognized as a created label: ${label}`);
  }

  // Calculate the duration of the label by doing the (total duration of the next label) - (total duration of this label)
  // If the next label doesn't exist (i.e. this label is the last one), find the totalDuration of the timeline since it still represents the total length
  const duration =
    (sorted_labels[label_idx + 1]?.[1] || timeline.totalDuration()) -
    sorted_labels[label_idx]![1];

  const positionParameter = sorted_labels[label_idx]![1] + duration * offset;
  return positionParameter.toString();
}
