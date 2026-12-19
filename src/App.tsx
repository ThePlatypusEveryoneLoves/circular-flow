import "./index.css";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
// ScrollSmoother requires ScrollTrigger
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SceneGraph } from "./components/scene-manager";
import { NodeStyleProperties } from "./components/create-node";
import { STEPS } from "./data/animations";

gsap.registerPlugin(useGSAP, DrawSVGPlugin, ScrollTrigger, ScrollSmoother);

export function App() {

  return (
    <div className="w-full min-h-screen">
      <div className="absolute">{/*<DottedBackground />*/}</div>
      <div className="mx-auto w-full pt-8 px-8 text-center flex flex-col justify-center items-center content-center z-10">
        <h1 className="text-5xl font-bold">Circular Flow</h1>
        <div className="p-10"></div>
        <div className="scene h-screen items-center justify-center flex flex-col">
          <SceneGraph stepTimeline={STEPS} node_style={new NodeStyleProperties()} />
        </div>
      </div>
    </div>
  );
}

// export function DottedBackground() {
//   const { scrollY } = useScroll();
//
//   const y_movement = useTransform(scrollY, (v) => -v / 8);
//
//   const backgroundPosition = useMotionTemplate`0px ${y_movement}px`;
//   return (
//     <div className="fixed left-0 top-0 -z-10 h-full w-full">
//       <motion.div
//         className="absolute inset-0 -z-10 h-full w-full bg-white bg-[radial-gradient(#c5cad3_1px,transparent_1px)] bg-size-[20px_20px]"
//         style={{ backgroundPosition }}
//       ></motion.div>
//     </div>
//   );
// }
