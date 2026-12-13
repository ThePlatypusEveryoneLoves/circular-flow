/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./App";

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// https://bun.com/docs/bundler/hot-reloading#import-meta-hot-data
type HotData = { root?: Root };
((import.meta.hot.data as HotData).root ??= createRoot(elem)).render(app);


/*
What needs to be done:
We need it to construct the flow model at the right time. That requires creating the scene and setting the animations.
First, we construct a graph representing the circular flow model. We got the basic stuff outlined already
Next, we create an animation manager that decides when each element should be rendered to the screen. It takes a scroll time and which element should be rendered
The animation manager should then have a function create_scene(CircularFlowModel) : React.JSX.Element which gets rendered as the app
How does create_scene() work?
- We store a record holding the node / edge as the key, and the React element as the value.
- Intially, we set the value for each node / edge as the default JSX element (either a bezier curve or rectangle)
- We iterate over the animation steps one-by-one. For each one, we see which one it affects. We encapsulate the JSX element with a new one which holds the scroll trigger for the next animation.
- Once we're all done, we store them all together as one div




*/
