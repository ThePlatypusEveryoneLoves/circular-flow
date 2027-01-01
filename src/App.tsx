import "./index.css";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
// ScrollSmoother requires ScrollTrigger
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SceneGraph } from "./components/scene-graph";
import { NodeStyleProperties } from "./components/create-node";
import { STEPS } from "./data/animations";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, ScrollTrigger, ScrollSmoother);

export function App(): ReactNode {
  // TODO: Handle mobile

  return (
    <div className="w-full min-h-screen">
      <div className="mx-auto w-full pt-8 px-8 text-center flex flex-col justify-center items-center content-center z-10">
        <h1 className="text-5xl font-bold">Circular Flow</h1>
        <div className="p-10"></div>
        <SceneGraph
          stepTimeline={STEPS}
          node_style={new NodeStyleProperties()}
        />
        <DottedBackground />
      </div>
    </div>
  );
}

function DottedBackground(): ReactNode {
  const y_movement = useRef(0);
  useGSAP(() => {
    ScrollTrigger.create({
      onUpdate: (self) => {
        y_movement.current = self.scroll() / 100;

        gsap.set(".anim-background", {
          backgroundPositionY: -y_movement.current,
        });
      },
    });

    console.log(y_movement.current);
  });

  return (
    <div className="fixed left-0 top-0 -z-10 h-full w-full">
      <div className="anim-background absolute inset-0 -z-10 h-full w-full bg-white bg-[radial-gradient(#c5cad3_1px,transparent_1px)] bg-size-[20px_20px]"></div>
    </div>
  );
}
